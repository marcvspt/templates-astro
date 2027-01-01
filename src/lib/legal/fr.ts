export default {
  title: 'Informations légales',
  summary: 'Navigation, confidentialité et utilisation de votre appareil.',
  draft: 'Brouillon non approuvé',
  date: 'Dernière révision éditoriale',
  operator: 'Exploitant',
  controller: 'Responsable du traitement',
  reserved: 'Tous droits réservés',
  scroll: 'Astro peut conserver la position de défilement dans l’historique et dans sessionStorage pendant la session de l’onglet pour la rétablir au retour.',
  theme: 'Le thème suit le système sans enregistrer de choix.',
  limit: 'À la demande, chaque instance compte les requêtes par IP en mémoire et refuse temporairement les excès (HTTP 429). Durée en secondes',
  terms: {
    title: 'Conditions générales',
    parts: [
      ['Objet et portée', 'Consultation publique des pages du site.'],
      ['Conditions d’utilisation', 'Respectez les droits des tiers et le fonctionnement du service.'],
      ['Contenus et propriété intellectuelle', 'Une éventuelle licence du code ne régit pas l’accès au service et ne confère pas en soi de droits sur les contenus ou marques.'],
      ['Disponibilité et responsabilité', 'Des interruptions sont possibles. Vos droits impératifs restent acquis.'],
      ['Modifications et contact', 'Consultez la date de révision et contactez l’exploitant indiqué ci-dessus.'],
    ],
  },
  privacy: {
    title: 'Avis de confidentialité',
    parts: [
      ['Responsable et contact', 'Pour exercer vos droits, utilisez les coordonnées du responsable ci-dessus.'],
      ['Données, finalités et bases juridiques', 'Votre navigateur transmet au serveur votre IP et le chemin demandé pour fournir la page. Sans cette requête, aucun affichage.'],
      ['Destinataires et transferts', 'L’hébergeur reçoit la requête. Les services externes reçoivent une requête distincte si vous suivez leurs liens.'],
      ['Conservation', 'La transmission dure le temps de la réponse. Les journaux du serveur exigent une analyse distincte.'],
      ['Droits et réclamations', 'Précisez votre demande et les éléments permettant de retrouver vos données. Le RGPD prévoit accès, rectification, effacement, limitation et, selon le cas, opposition, portabilité et retrait du consentement sans effet rétroactif. Réponse sous un mois, prolongeable de deux avec justification le premier mois. Vous pouvez saisir l’autorité de votre résidence, travail ou lieu de l’infraction dans l’UE.'],
      ['Décisions automatisées', 'L’application ne réalise ni profilage ni décision automatisée ayant des effets juridiques ou comparables importants.'],
    ],
  },
  cookies: {
    title: 'Cookies et stockage local',
    parts: [
      ['Ce que nous utilisons', 'La navigation ne nécessite pas de mémoriser des préférences.'],
      ['Inventaire', 'Le code examiné ne révèle aucun cookie HTTP ni utilisation de localStorage. L’infrastructure nécessite un examen distinct.'],
      ['Gestion des préférences', 'Bloquez ou effacez les données du site dans votre navigateur. Les journaux du serveur sont distincts.'],
    ],
  },
} as const;
