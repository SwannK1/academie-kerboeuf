export const dir="/images/academie-kerboeuf/recits/";
export const places=[
 ["plan","L’Académie","classe-mobile","Ouvre une fenêtre pour entrer dans l’école."],
 ["bibliotheque","La bibliothèque","noisette","Explore les rayons de Noisette et garde tes fiches préférées."],
 ["voyage","Le Grand Voyage","esteban","Suis Esteban et Gaston de Marseille jusqu’en Afrique."],
 ["compagnons","Les personnages","amis","Découvre chaque compagnon et relève sa mission."],
 ["cartable","Mon cartable","carte","Retrouve tes livres, ta pochette de séance et tes insignes."],
 ["aventures","Les aventures","explorer","Résous les énigmes pour compléter ton carnet de découvertes."],
] as const;
export type Place=typeof places[number][0];
export const at=(id:string)=>"/decouvrir/"+id;
export const people=[
 ["Esteban","esteban","Le manchot navigateur","Il ne part jamais sans une carte. Quand un indice lui échappe, il relit le message à voix haute.","Repère le premier indice sur la carte de la classe.","fonds-img-la-carte-oubliee","carte"],
 ["Gaston","gaston","Le hérisson collectionneur","Dans son sac, il garde des cailloux et quelques pièces. Il aime vérifier deux fois ses calculs.","Aide Gaston à payer ses achats.","fonds-img-les-achats-de-gaston","achats"],
 ["Noisette","noisette","La gardienne des rayons","Cet écureuil retrouve chaque livre grâce à ses étiquettes. Son rayon préféré raconte les secrets de la nature.","Découvre de quoi une plante a besoin.","fonds-cm-lumiere","plante"],
 ["Zoé","zoe","La grenouille curieuse","Elle observe la pluie depuis la fenêtre et dessine le chemin des gouttes dans son carnet.","Suis le voyage d’une goutte d’eau.","fonds-cm-cycle-eau","eau"],
 ["Félix","amis","Le lynx bâtisseur","Il rêve de construire un village miniature. Il joue au badminton et garde des carnets d’indices.","Lis son portrait et retrouve son projet.","fonds-cm-portrait-felix","portrait"],
 ["Hector","explorer","Le castor de l’atelier","Il classe les planchettes et prépare les outils. Une estimation lui permet de repérer une erreur.","Vérifie le total annoncé par Félix.","fonds-cm-atelier-hector","atelier"]
] as const;
export const stops=[
 ["Marseille","France","Au port, Esteban regarde les bateaux. Quel groupe de trois lettres fait le son « o » dans bateau ?","eau","au","eau se lit « o » à la fin de bateau.","voyage-marseille"],
 ["L’Atlas","Maroc","Gaston grimpe sur un sentier de montagne. Quelle chaussure lui conseilles-tu ?","Une sandale de plage","Une chaussure de marche","La semelle de marche aide Gaston à avancer sur les pierres.","voyage-atlas"],
 ["Dakar","Sénégal","La bibliothèque de Dakar reçoit 8 livres puis 6 autres. Combien de livres a-t-elle reçus ?","14","12","8 + 2 font 10. Il reste 4 livres, donc 14.","voyage-dakar"],
 ["Cameroun","Afrique centrale","Esteban observe trois arbres. Quelle étiquette doit-il écrire ?","trois arbre","trois arbres","Il y en a plusieurs. On met un s à la fin du nom.","studio-bc5150fbd1124141"],
 ["Kenya","Afrique de l’Est","Le carnet dit « Nous marchons ». Quel mot désigne les marcheurs ?","Nous","marchons","Nous désigne le groupe. Marchons indique l’action.","studio-bc5150fbd1124141"],
 ["Ouganda","Afrique de l’Est","Le soir, Gaston remplit quatre pages puis trois autres. Combien a-t-il écrit de pages ?","8","7","4 + 3 = 7. Le carnet de voyage est complet !","studio-bc5150fbd1124141"]
] as const;
export const quests=[
 ["carte","La carte oubliée","esteban","CE1","Esteban trouve une feuille pliée entre deux albums. Il la déplie avec Gaston. Une étoile entourée d’un cercle marque un lieu inconnu. Où était la feuille ?","Dans la cour","Entre deux albums","Sur le pont",1,"Relis la première phrase. Les albums cachent la feuille.","fonds-img-la-carte-oubliee"],
 ["livres","Le mot du port","noisette","CE1","Dans « Esteban range les livres », quel mot indique ce que fait Esteban ?","Esteban","livres","range",2,"Range est le verbe. On peut dire « Esteban rangeait les livres ».","fonds-pdf-laccord-sujet-verbe"],
 ["portrait","Le rêve de Félix","amis","CM2","« Je joue au badminton et je dévore des récits d’aventure. Un jour, je voudrais construire un village miniature. » Quel est le projet de Félix ?","Bâtir une maquette","Acheter une raquette","Écrire un roman",0,"Le groupe de mots « un jour » annonce son projet.","fonds-cm-portrait-felix"],
 ["cubes","La boîte de cubes","gaston","CP","Gaston a 5 cubes. Zoé lui en apporte 3. Combien en a-t-il maintenant ?","2","7","8",2,"Pars de 5 et avance de trois nombres. Tu arrives à 8.","fonds-cm-cubes"],
 ["achats","Au marché","gaston","CE1","Un livre coûte 4 € et un crayon coûte 3 €. Gaston donne 10 €. Quelle monnaie reçoit-il ?","3 €","7 €","1 €",0,"Il dépense 7 €. Pour aller de 7 à 10, il manque 3 €.","fonds-img-les-achats-de-gaston"],
 ["atelier","Les planchettes","amis","CM2","Hector reçoit 1 235 planchettes puis 2 456 autres. Félix annonce 3 091. Quel est le vrai total ?","3 091","3 691","3 681",1,"1 200 + 2 400 = 3 600 et 35 + 56 = 91. Le total est 3 691.","fonds-cm-atelier-hector"],
 ["eau","La goutte de Zoé","zoe","CM1","Une flaque disparaît au soleil. Une partie de l’eau se transforme en vapeur. Comment appelle-t-on ce changement ?","L’évaporation","La congélation","La pluie",0,"L’eau liquide devient de la vapeur d’eau invisible.","fonds-cm-cycle-eau"],
 ["plante","Le laboratoire","noisette","CE2","Noisette veut tester l’effet de la lumière. Elle choisit deux plantes semblables. Que doit-elle faire varier ?","La quantité d’eau","La taille des pots","La lumière reçue",2,"Une seule condition change. Garde la même terre, la même température et le même arrosage.","fonds-cm-lumiere"],
 ["regle","Le pont miniature","explorer","CE1","Un segment mesure 8 cm. Un autre mesure 5 cm. De combien le premier est-il plus long ?","13 cm","3 cm","4 cm",1,"On cherche la différence. 8 − 5 = 3 cm.","fonds-cm-regle"]
] as const;
export const trails=[["Les détectives de lecture","Plume d’or","esteban"],["Les bâtisseurs","Clé de cuivre","gaston"],["Les explorateurs","Feuille d’émeraude","zoe"]] as const;

export const gallery=["Accueil Choisir son niveau", "Accueil Illustration principale 01", "Accueil Illustration principale 02", "Addition et soustraction", "Apprendre", "Arts visuels", "Arts", "CM2 Atelier d’Hector Mathématiques 01", "CM2 Les classes des grands nombres Phase 3", "Calcul Addition par décomposition", "Carte mentale La forêt", "Ciel et nuages", "Comprendre", "Compréhension Le petit renard au parc", "Compréhension Un petit renard près du pont", "Direction Démarches", "Disciplines Français, maths et découverte du monde", "Décor en bois", "Défi Suites de nombres", "EMC et citoyenneté", "EPS", "Emploi du temps", "Français Le renard traverse le pont", "Français Récits et descriptions", "Grammaire, conjugaison et orthographe", "Grammaire Classes de mots", "Grammaire Trier les classes de mots", "Grandeurs et mesures", "Géographie De l’école à la région", "Géométrie Figures", "Géométrie Tracés", "Histoire Les grandes périodes 01", "Histoire Les grandes périodes 02", "Lecture Genres littéraires", "Manipulation", "Mathématiques Opérations et géométrie", "Mesures Utiliser la règle 01", "Méthodologie Organisation et mémorisation", "Niveau CE1", "Niveau CE2", "Niveau CM1", "Niveau CM2", "Niveau CP", "Niveau grande section", "Niveau moyenne section", "Niveau petite section", "Nom, déterminant et verbe", "Numération Centaines, dizaines et unités", "Numération Dizaines et unités", "Organisation de l’école", "Outils Progression", "Outils Séquence", "Parcours histoire Civilisations", "Parcours mathématiques", "Parcours sciences", "Passé, présent et futur", "Questionner le monde Horloge", "Résolution de problèmes Élèves et véhicules", "Résoudre un problème en quatre étapes", "Schéma explicatif Cycle de l’eau", "Sciences Le vivant, la matière et l’énergie", "S’entraîner", "Tableau des matières scolaires", "Univers de Félix et Nabi"];
export const notebooks=[
 ["ce1","Gaston","Fête au jardin"],
 ["ce2","Esteban","Sur les traces d’Alba"],
 ["cm1","Noisette","L’appel de la mousson"],
 ["cm2","Félix","Du CM2 à la 6e"]
] as const;
