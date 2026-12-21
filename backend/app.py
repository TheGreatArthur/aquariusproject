""" API Flask d'Aquarius : catalogue des poissons, familles, invertébrés et plantes, et formulaire de contact

Chaque route accepte `?lang=en` ou `?lang=ja` pour les noms communs et les textes des espèces (translations.py).
"""

import os
import smtplib
from pathlib import Path

from flask import Flask, request
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy

import contact
from models import Poisson, Famille, Invertebre, Plante, Profil
from translations import language, translate

# Instantané de la base pour la démo en ligne, ouvert en lecture seule (make demo-db)
DEMO_DB = Path(__file__).resolve().parent / 'demo' / 'aquarius.db'
DEMO_DSN = f'sqlite:///file:{DEMO_DB}?mode=ro&immutable=1&uri=true'

try:
    from config import DSN
except ModuleNotFoundError:
    # Déploiement (Vercel) : pas de config.py, l'API sert l'instantané sauf si AQUARIUS_DSN désigne une autre base
    DSN = os.environ.get('AQUARIUS_DSN', DEMO_DSN)

app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = DSN
db = SQLAlchemy(app)

CORS(app)


@app.route('/poissons')
def poissons():
    """ Liste des poissons ; la recherche et le filtre par famille se font dans le navigateur, sur cette liste
    """
    lang = language()
    # Ligne « Ordre › Famille » de chaque fiche (arbre des espèces), sans charger les textes des fiches
    classifications = dict(db.session.execute(db.select(Profil.id_poisson, Profil.classification)).all())
    return {'poissons': [translate({**p.as_dict(), 'classification': classifications.get(p.id)}, 'fish', lang)
                         for p in db.session.scalars(db.select(Poisson))]}


@app.route('/poissons/<int:id>')
def get_poisson(id: int):
    poisson: Poisson = db.session.get(Poisson, id)

    if not poisson:
        return 'Fish not found', 404

    # La fiche descriptive n'est renvoyée que sur le détail, pas dans la liste (textes longs, points de carte)
    return translate({**poisson.as_dict(), 'profil': poisson.profil.as_dict() if poisson.profil else None}, 'fish',
                     language())


@app.route('/poissons/familles')
def get_familles():
    familles = db.session.scalars(db.select(Famille).order_by(Famille.nom))

    return {'familles': [f.as_dict() for f in familles]}


# Champs de la liste des plantes : les textes et les sources ne sont renvoyés que sur le détail
PLANTE_LISTE = (
    'id', 'nom_scientifique', 'nom_commun', 'famille', 'type', 'positions', 'difficulte', 'croissance', 'lumiere_mini',
    'lumiere_maxi', 'co2', 'ph_mini', 'ph_maxi', 'temp_mini', 'temp_maxi', 'hauteur_mini', 'hauteur_maxi', 'usages',
)


@app.route('/plantes')
def plantes():
    """ Liste des plantes, avec leur photo principale """
    liste = db.session.scalars(db.select(Plante).order_by(Plante.nom_commun))
    lang = language()
    return {'plantes': [translate({**{k: getattr(p, k) for k in PLANTE_LISTE},
                                   'image': p.images[0] if p.images else None}, 'plants', lang)
                        for p in liste]}


@app.route('/plantes/<int:id>')
def get_plante(id: int):
    plante: Plante = db.session.get(Plante, id)

    if not plante:
        return 'Plant not found', 404

    return translate(plante.as_dict(), 'plants', language())


# Champs de la liste des invertébrés, comme pour les poissons : la fiche descriptive n'est renvoyée que sur le détail
INVERTEBRE_LISTE = (
    'id', 'nom_scientifique', 'nom_commun', 'variete', 'groupe', 'famille', 'installation', 'comportement', 'mode_vie',
    'taille', 'litrage_mini', 'nb_individus', 'ph_mini', 'ph_maxi', 'gh_mini', 'gh_maxi', 'temp_mini', 'temp_maxi',
    'regime', 'zone_geo', 'reproduction',
)


@app.route('/invertebres')
def invertebres():
    """ Liste des invertébrés (crevettes, crabes, escargots, écrevisses), avec leur photo principale """
    liste = db.session.scalars(db.select(Invertebre).order_by(Invertebre.nom_commun))
    lang = language()
    return {'invertebres': [translate({**{k: getattr(i, k) for k in INVERTEBRE_LISTE},
                                       'image': i.images[0] if i.images else None}, 'invertebrates', lang)
                            for i in liste]}


@app.route('/invertebres/<int:id>')
def get_invertebre(id: int):
    invertebre: Invertebre = db.session.get(Invertebre, id)

    if not invertebre:
        return 'Invertebrate not found', 404

    return translate(invertebre.as_dict(), 'invertebrates', language())


@app.post('/contact')
def envoyer_contact():
    """ Message du formulaire de contact, remis par e-mail au serveur de l'éditeur (contact.py) """
    data = request.get_json(silent=True) or {}
    if erreurs := contact.erreurs(data):
        return {'erreurs': erreurs}, 400
    if contact.robot(data):
        # Le robot croit avoir réussi : rien ne lui indique le piège
        return {'ok': True}, 202
    if not contact.configure():
        return {'erreur': 'non configuré'}, 503
    if attente := contact.attente(data):
        return {'erreur': 'trop de messages'}, 429, {'Retry-After': str(attente)}
    try:
        contact.envoyer(data)
    except (OSError, smtplib.SMTPException):
        app.logger.exception('Envoi du formulaire de contact impossible')
        return {'erreur': 'envoi'}, 502
    return {'ok': True}, 202
