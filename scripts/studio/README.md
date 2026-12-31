# Studio local de l’Académie

Sur le Mac de Swann, ouvrir **Studio.command** dans le Finder. Le studio utilise Python 3 et PyMuPDF déjà présents. Fermer avec **Quitter**. Aucun serveur ni compte supplémentaire.

1. **Importer des PDF** permet une sélection multiple. Le studio conserve une copie nettoyée hors du site et laisse les originaux en place. Il repère les fichiers identiques déjà importés dans ce studio. Un même nom avec un contenu différent produit une nouvelle fiche. Pour une correction, utiliser **Remplacer le PDF**.
2. **Aperçu, classement et validation** ouvre le document dans Aperçu. Examiner toutes les pages et vérifier le rendu, les droits et la confidentialité. Corriger le titre suggéré, préciser la notion, l’objectif, le niveau, la matière et le type. Pour créer une collection, saisir son nom puis réutiliser exactement ce nom pour les fiches suivantes.
3. **Garder en brouillon** conserve le travail privé. **Contrôles effectués** prépare une diffusion locale. Le choix de validation implique que le document est prêt à être diffusé. Vérifier le texte sélectionnable, les images, les noms et le corrigé. Ne jamais importer un document confidentiel ou un PDF de provenance douteuse. Le nettoyage technique ne garantit ni l’anonymat ni l’accessibilité.
4. **Remplacer le PDF** conserve l’identifiant. **Reprendre une ancienne version** demande une nouvelle vérification. **Retirer** supprime le PDF de diffusion du catalogue local et du dossier public local. Les copies déjà téléchargées subsistent.
5. Pour mettre en ligne, faire contrôler ensemble les modifications de **content/studio.json** et **public/studio** dans la prévisualisation de la branche, puis déployer cette révision sur le projet Académie. Après un retrait, vérifier que l’ancienne adresse ne répond plus sur la production et purger les caches maîtrisés. Les anciennes révisions Git et les déploiements antérieurs peuvent conserver la copie. Le studio ne déclenche aucun déploiement.

Le studio gère ses propres documents sur un seul Mac. Sauvegarder le journal et les copies privées dans **~/Library/Application Support/Academie Kerboeuf/Studio** hors du dépôt. À ouvrir depuis le Finder avec Aller → Aller au dossier. Ne jamais publier ce dossier. Le journal contient les chemins source. Éviter les sessions concurrentes et vérifier que chaque PDF public figure dans le catalogue avant déploiement, notamment après une interruption.

Limites par fichier : PDF statique de 1 à 40 pages et 16 Mio au plus, sans formulaire, lien, calque, annotation ou pièce jointe. Contrôler que la copie conserve le texte et l’ordre de lecture. Les propositions de titre et de niveau sont indicatives. Les doublons visuellement proches nécessitent une comparaison manuelle.

Le test technique se lance avec **python3 -B test_studio.py** depuis ce dossier. Il utilise un répertoire temporaire indépendant.
