// Aliments courants sans code-barres. Valeurs moyennes arrondies pour 100 g (ou 100 ml), à titre indicatif.
// nom | catégorie | kcal | protéines | glucides | lipides | fibres | sucres | saturés | sel | portions
const BRUT = `
Pomme|fruit|53|0.3|11.6|0.2|2.1|10|0.1|0|1 moyenne=150;1 petite=110
Poire|fruit|55|0.4|12|0.2|3.1|9.5|0|0|1 moyenne=160
Banane|fruit|90|1.1|20|0.3|2.6|15|0.1|0|1 moyenne=120;1 petite=90
Orange|fruit|46|0.9|9|0.2|2.3|8.5|0|0|1 moyenne=150
Clémentine|fruit|47|0.8|9.5|0.2|1.7|9|0|0|1 pièce=60
Citron|fruit|28|0.8|3|0.3|2.8|2.5|0|0|1 pièce=100
Pamplemousse|fruit|37|0.7|7.5|0.2|1.6|7|0|0|1/2 pièce=150
Kiwi|fruit|60|1|11|0.6|3|9|0.1|0|1 pièce=85
Fraise|fruit|33|0.7|5.7|0.3|2|5.5|0|0|1 bol=150;1 pièce=15
Framboise|fruit|45|1.2|5|0.6|6.5|4.5|0|0|1 barquette=125
Myrtille|fruit|55|0.7|11|0.4|2.5|10|0|0|1 barquette=125
Mûre|fruit|43|1.4|5.5|0.5|5.3|5|0|0|1 poignée=60
Cerise|fruit|66|1.1|14|0.2|1.7|13|0|0|10 pièces=70
Raisin|fruit|70|0.7|16|0.2|1|16|0|0|1 petite grappe=120
Pêche|fruit|43|0.9|9|0.2|1.6|8.5|0|0|1 moyenne=140
Nectarine|fruit|45|1.1|9|0.3|1.7|8.5|0|0|1 moyenne=130
Abricot|fruit|47|0.9|9.5|0.2|1.8|9|0|0|1 pièce=45
Prune|fruit|48|0.7|10|0.2|1.5|9.5|0|0|1 pièce=45
Mangue|fruit|65|0.7|14|0.3|1.7|13.5|0.1|0|1/2 mangue=150
Ananas|fruit|53|0.5|11.8|0.2|1.3|11|0|0|1 tranche=90
Melon|fruit|33|0.9|7|0.1|0.9|7|0|0.04|1/2 petit melon=200
Pastèque|fruit|33|0.6|7.3|0.1|0.4|7|0|0|1 tranche=250
Grenade|fruit|75|1.5|14|1|3.5|13|0.1|0|1/2 pièce=90
Figue fraîche|fruit|70|0.9|15|0.3|3|14|0|0|1 pièce=45
Datte séchée|fruit|290|2.2|67|0.3|7.5|64|0|0.02|1 pièce=8
Abricot sec|fruit|245|3.2|53|0.5|7.5|48|0|0.02|1 pièce=8
Raisins secs|fruit|305|3|70|0.6|4|68|0.1|0.05|1 cuillère à soupe=15
Pruneau|fruit|235|2.2|52|0.4|6.5|40|0|0.01|1 pièce=10
Compote sans sucre ajouté|fruit|50|0.3|11|0.2|1.6|10|0|0|1 gourde=90;1 pot=100
Avocat|fruit|165|1.8|1.8|16|4.5|0.5|2.5|0.01|1/2 avocat=70;1 avocat=140
Carotte|legume|38|0.7|7|0.2|2.7|5.5|0|0.1|1 moyenne=80
Tomate|legume|18|0.9|2.7|0.2|1.2|2.5|0|0.01|1 moyenne=120
Tomates cerises|legume|25|1.2|3.8|0.3|1.6|3.5|0|0.02|10 pièces=120
Concombre|legume|13|0.7|1.8|0.1|0.7|1.6|0|0.01|1/4 concombre=90
Courgette|legume|17|1.2|2|0.3|1.1|1.9|0.1|0.01|1 moyenne=200
Aubergine|legume|24|1|3|0.2|3|2.5|0|0|1/2 aubergine=140
Poivron rouge|legume|30|1|4.8|0.3|2|4.5|0|0.01|1 pièce=150
Poivron vert|legume|21|0.9|2.7|0.3|1.9|2.4|0|0.01|1 pièce=150
Brocoli|legume|33|2.9|2.8|0.5|2.9|1.6|0.1|0.05|1 portion=150
Chou-fleur|legume|25|1.9|2.7|0.3|2.1|2.2|0.1|0.05|1 portion=150
Chou blanc|legume|26|1.3|3.6|0.1|2.5|3.2|0|0.04|1 bol=80
Chou rouge|legume|30|1.4|4.5|0.2|2.1|3.8|0|0.05|1 bol=80
Choux de Bruxelles|legume|43|3.4|4.5|0.5|3.9|2.5|0.1|0.05|1 portion=150
Épinards|legume|25|2.8|1.4|0.5|2.3|0.4|0.1|0.2|1 portion cuite=150;1 poignée=30
Haricots verts|legume|30|1.8|3.7|0.2|3.3|1.8|0|0.01|1 portion=150
Petits pois|legume|78|5.4|10|0.6|5.5|4|0.1|0.01|1 portion=120
Maïs doux|legume|88|3|15|1.4|2.4|5|0.2|0.4|1 petite boîte=140
Champignon de Paris|legume|22|2.7|1.5|0.4|1.2|1|0.1|0.01|5 pièces=100
Oignon|legume|38|1.1|7|0.2|1.6|5|0|0.01|1 moyen=100
Échalote|legume|65|1.8|13|0.2|2|7|0|0.02|1 pièce=25
Ail|legume|125|6|22|0.4|4|1.5|0.1|0.03|1 gousse=5
Poireau|legume|30|1.3|4.3|0.3|2.6|3|0|0.02|1 moyen=150
Salade verte|legume|14|1.2|1.3|0.2|1.3|1|0|0.03|1 bol=60
Roquette|legume|24|2.6|2|0.6|1.6|1.8|0.1|0.07|1 poignée=25
Mâche|legume|19|2|0.7|0.4|1.8|0.5|0|0.02|1 poignée=30
Endive|legume|16|1|2.2|0.1|1.3|1.5|0|0.01|1 pièce=130
Radis|legume|15|0.8|2|0.1|1.4|1.9|0|0.07|10 pièces=100
Betterave cuite|legume|45|1.7|7.7|0.2|2.4|7|0|0.15|1 petite=100
Céleri rave|legume|33|1.4|4.6|0.3|2.8|2|0|0.25|1 portion=100
Fenouil|legume|22|1.2|2.4|0.2|2.8|2|0|0.1|1/2 bulbe=120
Asperge|legume|22|2.4|1.8|0.2|1.8|1.4|0|0.01|5 pièces=120
Artichaut cuit|legume|48|2.7|4.5|0.3|7.5|1|0|0.15|1 pièce=130
Courge butternut|legume|42|1|8|0.1|2|3.5|0|0.01|1 portion=200
Potiron|legume|24|0.9|4|0.1|1.5|2.8|0|0.01|1 portion=200
Ratatouille|legume|62|1.1|5|3.8|2|4|0.5|0.6|1 assiette=250
Soupe de légumes|legume|36|0.9|5|1.2|1.1|2|0.4|0.6|1 bol=250
Gingembre frais|legume|72|1.8|14|0.8|2|1.7|0.2|0.03|1 morceau=5
Persil|legume|40|3|4|0.8|3.8|0.9|0.1|0.1|1 cuillère à soupe=4
Basilic|legume|30|3|2.2|0.7|2.2|0.3|0|0.01|5 feuilles=3
Pâtes cuites|feculent|145|5|28|0.8|1.9|0.7|0.2|0.01|1 assiette=200;1 portion=150
Pâtes crues|feculent|358|12.5|71|1.6|3.2|3|0.3|0.01|1 portion=80;1 grosse portion=100
Pâtes complètes cuites|feculent|140|5.5|25|1.1|4.4|0.8|0.2|0.01|1 assiette=200
Riz blanc cuit|feculent|135|2.8|29|0.3|0.6|0.1|0.1|0.01|1 assiette=180;1 portion=130
Riz blanc cru|feculent|352|7.3|78|0.7|1.2|0.2|0.2|0.01|1 portion=60
Riz complet cuit|feculent|142|3.1|28|1.1|1.9|0.3|0.2|0.01|1 assiette=180
Semoule cuite|feculent|135|4.6|27|0.4|1.8|0.5|0.1|0.02|1 assiette=180
Semoule crue|feculent|358|12.5|72|1.3|4|2|0.3|0.02|1 portion=60
Quinoa cuit|feculent|122|4.4|20|1.9|2.8|0.9|0.2|0.01|1 portion=150
Quinoa cru|feculent|365|14|59|6|7|3|0.7|0.01|1 portion=60
Boulgour cuit|feculent|95|3.2|18|0.3|3.6|0.2|0.1|0.01|1 portion=150
Boulgour cru|feculent|345|12|66|1.6|10|0.8|0.3|0.02|1 portion=60
Pomme de terre vapeur|feculent|80|1.8|17|0.1|1.8|0.9|0|0.01|1 moyenne=120
Purée de pommes de terre|feculent|95|2|14|3.2|1.5|1.2|1.9|0.6|1 assiette=200
Frites|feculent|290|3.8|36|14|3.8|0.5|1.5|0.5|1 portion=130;1 petite portion=80
Patate douce cuite|feculent|80|1.6|16.5|0.1|2.9|6.5|0|0.08|1 moyenne=180
Nouilles de riz cuites|feculent|108|1.8|24|0.2|0.9|0|0|0.02|1 assiette=200
Gnocchis|feculent|165|4|34|0.8|2|0.9|0.2|1|1 portion=180
Flocons d’avoine|feculent|372|13|59|7|10|1|1.3|0.01|1 portion=50;4 cuillères à soupe=40
Farine de blé|feculent|350|10|73|1|3.2|1|0.2|0.01|1 cuillère à soupe=10
Muesli sans sucre ajouté|feculent|370|10.5|60|8|8.5|14|1.5|0.05|1 bol=50
Céréales au chocolat|feculent|385|7|77|4.2|6|28|1.7|0.5|1 bol=40
Pétales de maïs|feculent|378|7|84|0.9|3|8|0.2|1.1|1 bol=35
Tortilla de blé|feculent|305|8.3|50|7.2|3|2.5|2.5|1.2|1 moyenne=62
Galette de sarrasin|feculent|190|5.5|34|2.8|3.5|0.8|0.6|1|1 galette=90
Galette de riz soufflé|feculent|385|8|81|2.8|3.5|0.5|0.6|0.1|1 galette=8
Baguette|pain|280|9|57|1.3|3.5|3|0.3|1.4|1/4 de baguette=62;1/2 baguette=125
Baguette tradition|pain|270|8.8|55|1|3.6|2.5|0.2|1.4|1/4 de baguette=62
Pain complet|pain|245|9.5|44|2.2|6.8|2.5|0.4|1.2|1 tranche=40
Pain de campagne|pain|258|8.5|52|1.2|4|2|0.2|1.3|1 tranche=45
Pain de mie|pain|275|8|49|4.2|3.6|6|0.5|1.1|1 tranche=28;2 tranches=56
Pain de seigle|pain|235|7|45|1.4|7|2.8|0.2|1.3|1 tranche=40
Pain burger|pain|285|8.5|49|5.5|2.8|7|1|1.1|1 pain=60
Pain pita|pain|265|9|54|1.2|2.6|2.5|0.2|1.1|1 pain=70
Biscotte|pain|395|10.5|75|5|5|6|0.8|1.3|1 biscotte=9
Croissant|pain|420|8|46|22|2.5|8|13.5|1|1 pièce=55
Pain au chocolat|pain|425|7.5|46|23|3|13|13.5|0.8|1 pièce=65
Brioche|pain|375|8.5|50|15|2|14|8|0.9|1 tranche=35
Crêpe nature|pain|205|6.3|27|7.8|1.1|7|3|0.6|1 crêpe=50
Gaufre|pain|400|6.5|49|19.5|1.5|22|9|0.7|1 pièce=45
Poulet, blanc cuit|viande|150|30|0|3.2|0|0|0.9|0.2|1 filet=130
Poulet, blanc cru|viande|110|23.5|0|1.7|0|0|0.5|0.15|1 filet=150
Poulet, cuisse rôtie avec peau|viande|225|25|0|14|0|0|3.9|0.3|1 cuisse=150
Dinde, escalope cuite|viande|140|29.5|0|2.3|0|0|0.7|0.2|1 escalope=120
Bœuf haché 5 %, cuit|viande|160|26|0|6.3|0|0|2.8|0.2|1 steak=100
Bœuf haché 15 %, cuit|viande|245|25|0|16|0|0|7|0.2|1 steak=100
Bœuf haché 5 %, cru|viande|128|21|0|5|0|0|2.2|0.17|1 portion=125
Steak de bœuf grillé|viande|175|28|0|7|0|0|2.8|0.15|1 steak=140
Entrecôte grillée|viande|235|26|0|14.5|0|0|6|0.15|1 pièce=180
Rôti de bœuf|viande|150|28|0|4.2|0|0|1.7|0.15|2 tranches=100
Porc, filet cuit|viande|165|29|0|5.4|0|0|1.9|0.15|1 portion=120
Côte de porc grillée|viande|225|27|0|13|0|0|4.7|0.17|1 côte=130
Veau, escalope cuite|viande|155|31|0|3.4|0|0|1.2|0.2|1 escalope=120
Agneau, gigot rôti|viande|210|27|0|11.3|0|0|4.8|0.17|2 tranches=100
Canard, magret cuit|viande|205|27.5|0|10.5|0|0|3.3|0.2|1/2 magret=150
Jambon blanc|viande|115|21|0.8|3|0|0.7|1.1|1.9|1 tranche=40
Jambon cru|viande|225|27|0.3|12.8|0|0.2|4.6|5|1 tranche=20
Lardons|viande|270|16.5|0.7|22.5|0|0.5|8.5|2.5|1 poignée=50
Bacon|viande|125|21|0.8|4.2|0|0.8|1.6|2.8|2 tranches=30
Saucisse de Toulouse cuite|viande|290|18|0.8|24|0|0.5|9|1.8|1 pièce=120
Merguez cuite|viande|295|17|1.2|24.5|0.5|0.8|10|2|1 pièce=55
Saucisson sec|viande|415|26|2|34|0|1.5|13|5|5 tranches=30
Chorizo|viande|455|24|2.5|38.5|0|1.5|14.5|4|5 tranches=30
Pâté de campagne|viande|320|14.5|3|28|0|1|10|1.7|1 tranche=50
Nuggets de poulet|viande|250|14.5|17|13.5|1|0.8|2|1.2|6 pièces=110
Cordon bleu|viande|230|14.5|14|12.7|1|1|4|1.2|1 pièce=100
Saumon cuit|poisson|205|23|0|12.5|0|0|2.3|0.12|1 pavé=130
Saumon cru|poisson|195|20|0|13|0|0|2.4|0.11|1 pavé=140
Saumon fumé|poisson|180|22.5|0.5|10|0|0.3|1.8|3|1 tranche=35
Thon au naturel|poisson|113|26|0|0.9|0|0|0.3|0.8|1 petite boîte=95
Thon à l’huile égoutté|poisson|190|27|0|9|0|0|1.4|0.9|1 petite boîte=100
Cabillaud cuit|poisson|90|20.5|0|0.8|0|0|0.2|0.25|1 dos=140
Colin cuit|poisson|88|19.5|0|1.1|0|0|0.3|0.3|1 filet=120
Sardines à l’huile|poisson|210|24.5|0|12.5|0|0|3|0.9|1 boîte=95
Maquereau fumé|poisson|290|20|0|23.5|0|0|5.5|2|1 filet=80
Truite cuite|poisson|150|22.5|0|6.6|0|0|1.5|0.15|1 filet=120
Crevettes cuites|poisson|95|21|0.3|1|0|0|0.2|1.6|10 pièces=80
Moules cuites|poisson|115|18|4|2.8|0|0|0.6|0.9|1 assiette=150
Poisson pané|poisson|215|12.5|18|10|1.2|1|1.1|0.9|1 pièce=100
Surimi|poisson|105|8|13|2.3|0.2|4|0.3|1.7|4 bâtonnets=64
Œuf entier|oeuf|143|12.6|0.7|10|0|0.4|2.8|0.35|1 œuf=55;2 œufs=110
Blanc d’œuf|oeuf|48|10.8|0.7|0.1|0|0.7|0|0.4|1 blanc=33
Jaune d’œuf|oeuf|315|16|1|27.5|0|0.3|9|0.12|1 jaune=18
Omelette nature|oeuf|165|11.5|0.7|13|0|0.5|4.2|0.6|2 œufs=120
Lait entier|laitier|64|3.3|4.7|3.6|0|4.7|2.3|0.1|1 verre=200;1 bol=250
Lait demi-écrémé|laitier|46|3.3|4.8|1.5|0|4.8|1|0.1|1 verre=200;1 bol=250
Lait écrémé|laitier|34|3.4|4.9|0.1|0|4.9|0.1|0.1|1 verre=200
Boisson au soja nature|laitier|40|3.6|1.5|2|0.6|1|0.3|0.1|1 verre=200
Boisson à l’amande|laitier|25|0.6|2.5|1.3|0.3|2.2|0.1|0.12|1 verre=200
Boisson à l’avoine|laitier|45|0.8|7.5|1.1|0.8|4|0.2|0.1|1 verre=200
Yaourt nature|laitier|60|4|5|2.8|0|5|1.8|0.13|1 pot=125
Yaourt nature 0 %|laitier|44|4.4|5.8|0.2|0|5.6|0.1|0.14|1 pot=125
Yaourt grec|laitier|125|4.5|4.5|10|0|4|6.5|0.12|1 pot=150
Yaourt aux fruits|laitier|95|3.5|14|2.6|0.2|13|1.7|0.12|1 pot=125
Skyr nature|laitier|60|10.5|4|0.2|0|4|0.1|0.1|1 pot=140
Fromage blanc 3 %|laitier|76|7.5|4|3.2|0|3.8|2.1|0.1|1 bol=150;1 pot=100
Fromage blanc 0 %|laitier|48|7.8|4|0.1|0|3.9|0.1|0.1|1 bol=150
Petit-suisse 20 %|laitier|140|9.5|3.5|10|0|3.4|6.8|0.1|1 pièce=60
Emmental|laitier|375|28|0.5|29|0|0.3|18.5|0.7|1 part=30;1 poignée râpé=30
Comté|laitier|415|27|0.5|34|0|0.2|21.5|0.9|1 part=30
Gruyère|laitier|410|28|0.4|33|0|0.2|21|1|1 part=30
Camembert|laitier|280|20|0.5|22|0|0.4|14.5|1.5|1 part=30
Brie|laitier|335|18|0.5|29|0|0.4|18.5|1.5|1 part=30
Mozzarella|laitier|240|17.5|1.5|18|0|1|12|0.6|1/2 boule=62;1 boule=125
Mozzarella râpée|laitier|300|22|2|22.5|0|0.8|15|1.2|1 poignée=30
Fromage de chèvre frais|laitier|205|12|2.5|16.5|0|2|11|0.9|1 part=30
Bûche de chèvre|laitier|300|19|1|24.5|0|0.5|17|1.5|2 rondelles=30
Feta|laitier|270|15|1.5|22.5|0|1|15.5|2.6|1 part=40
Roquefort|laitier|365|18.5|1|32|0|0.5|20.5|3.6|1 part=25
Parmesan|laitier|400|34|0.5|29|0|0.2|19|1.6|1 cuillère à soupe=8;1 part=20
Raclette|laitier|355|23|0.8|29|0|0.3|18.5|1.8|1 tranche=30
Ricotta|laitier|150|8.5|3.5|11.5|0|3.2|7.5|0.4|2 cuillères à soupe=50
Fromage à tartiner nature|laitier|240|5.5|4|23|0|3.8|15|0.8|1 cuillère à soupe=20
Crème fraîche 30 %|laitier|295|2.4|2.8|30.5|0|2.8|20.5|0.08|1 cuillère à soupe=20
Crème légère 15 %|laitier|165|2.8|4|15|0|3.8|10|0.1|1 cuillère à soupe=20
Béchamel|laitier|115|3.5|9|7|0.3|4|4|0.8|1 louche=80
Lentilles cuites|legumineuse|118|9|16|0.5|6|0.6|0.1|0.01|1 assiette=200;1 portion=150
Lentilles corail crues|legumineuse|350|25|52|1.7|11|2|0.3|0.02|1 portion=60
Pois chiches cuits|legumineuse|140|8|19|2.7|6.5|1|0.3|0.4|1/2 boîte=130
Haricots rouges cuits|legumineuse|115|8.5|15|0.6|8|0.8|0.1|0.4|1/2 boîte=125
Haricots blancs cuits|legumineuse|110|7.5|15|0.5|7|0.5|0.1|0.3|1/2 boîte=125
Houmous|legumineuse|290|7|11|23|5|0.8|2.5|1.1|2 cuillères à soupe=50
Tofu nature|legumineuse|130|13.5|2|7.6|0.8|0.6|1.2|0.02|1/2 bloc=100
Tofu fumé|legumineuse|160|16.5|1.5|9.5|1|0.5|1.5|1|1/2 bloc=100
Tempeh|legumineuse|190|19|6|9|6|1|1.7|0.02|1 portion=100
Edamame|legumineuse|125|11.5|7|5.2|5|2.2|0.7|0.01|1 bol=100
Falafel|legumineuse|270|10|25|13.5|6.5|2.5|1.6|1.1|4 pièces=80
Amandes|noix|605|22|8|52|12.5|4.5|4.2|0.01|1 poignée=30
Noix|noix|695|15|7|67|6.5|3|6.5|0.01|1 poignée=30
Noisettes|noix|670|15|7.5|62|10|4.5|4.5|0.01|1 poignée=30
Noix de cajou|noix|600|19|25|47|4|6|9|0.03|1 poignée=30
Pistaches|noix|595|22|16|47|10|7|5.8|0.02|1 poignée=30
Cacahuètes|noix|615|26|12|50|8.5|5|7.5|0.02|1 poignée=30
Beurre de cacahuète|noix|625|25|14|51|7|7|9|0.8|1 cuillère à soupe=20
Purée d’amande|noix|630|22|9|55|10|4.5|4.5|0.01|1 cuillère à soupe=20
Graines de chia|noix|445|19|5|31|34|0.5|3.3|0.04|1 cuillère à soupe=12
Graines de tournesol|noix|610|21|14|50|9|2.5|5|0.01|1 cuillère à soupe=10
Graines de courge|noix|575|30|8|46|6.5|1.4|8.5|0.02|1 cuillère à soupe=10
Graines de sésame|noix|605|18|10|51|13|0.4|7|0.03|1 cuillère à soupe=10
Noix de coco râpée|noix|655|6.5|7|63|16|6.5|56|0.08|1 cuillère à soupe=8
Huile d’olive|gras|900|0|0|100|0|0|14.5|0|1 cuillère à soupe=10;1 cuillère à café=4
Huile de tournesol|gras|900|0|0|100|0|0|11|0|1 cuillère à soupe=10
Huile de colza|gras|900|0|0|100|0|0|7.5|0|1 cuillère à soupe=10
Beurre doux|gras|745|0.7|0.7|82|0|0.7|54|0.05|1 noisette=10
Beurre demi-sel|gras|730|0.7|0.7|80.5|0|0.7|53|2|1 noisette=10
Margarine|gras|540|0.2|0.4|59.5|0|0.3|15|0.6|1 noisette=10
Lait de coco|gras|185|1.8|3|18|0.8|2.5|16|0.05|1 petite brique=200
Mayonnaise|sauce|710|1.2|1.8|78|0|1.4|6.5|1.4|1 cuillère à soupe=15
Ketchup|sauce|105|1.3|24|0.2|0.8|22|0|2.2|1 cuillère à soupe=17
Moutarde|sauce|150|7|5|11|3.5|3|0.7|5.5|1 cuillère à café=5
Vinaigrette|sauce|460|0.6|4|49|0.2|3|5.5|1.8|1 cuillère à soupe=15
Vinaigre balsamique|sauce|90|0.5|21|0|0|18|0|0.05|1 cuillère à soupe=15
Sauce soja|sauce|70|9|7|0.2|0.6|1.5|0|14|1 cuillère à soupe=15
Sauce tomate|sauce|50|1.4|6.5|1.7|1.7|5|0.3|0.8|1 louche=100
Coulis de tomate|sauce|35|1.5|5.5|0.3|1.5|4.5|0.1|0.4|1 petite brique=200
Pesto vert|sauce|460|5|6|46|2|2.5|6.5|2.8|1 cuillère à soupe=20
Sauce burger|sauce|390|1.2|11|38|0.6|9|3.2|1.8|1 cuillère à soupe=15
Sauce blanche au yaourt|sauce|180|2.5|6|16|0.2|5|2|1|2 cuillères à soupe=40
Guacamole|sauce|160|1.6|4|14.5|4|1.5|2.2|0.9|2 cuillères à soupe=50
Curry en poudre|sauce|345|13|33|13|28|2.5|1.6|0.2|1 cuillère à café=3
Sucre|sucre|400|0|100|0|0|100|0|0|1 morceau=5;1 cuillère à café=5
Miel|sucre|325|0.4|80.5|0.1|0.2|79|0|0.01|1 cuillère à café=10
Confiture|sucre|250|0.4|61|0.1|1|59|0|0.03|1 cuillère à soupe=20
Sirop d’érable|sucre|270|0|67|0.1|0|61|0|0.02|1 cuillère à soupe=20
Pâte à tartiner chocolat-noisette|sucre|540|6|57|31|3|56|9.5|0.1|1 cuillère à soupe=20
Chocolat noir 70 %|sucre|580|8.5|35|42|12|29|25|0.02|2 carrés=20
Chocolat au lait|sucre|545|7.5|57|31.5|2|55|19|0.2|2 carrés=20
Cacao non sucré|sucre|365|21|14|20|30|1|12|0.05|1 cuillère à soupe=8
Biscuit sablé|sucre|495|6|66|22.5|2|23|13|0.9|2 biscuits=25
Cookie|sucre|485|5.5|62|23.5|3|34|11.5|0.8|1 pièce=40
Madeleine|sucre|455|6|52|24.5|1.2|26|4|0.8|1 pièce=25
Gâteau au chocolat|sucre|405|6|46|21|3|32|10.5|0.5|1 part=80
Tarte aux pommes|sucre|245|2.7|34|10.5|2|18|5.5|0.3|1 part=120
Glace à la vanille|sucre|205|3.5|24|10.5|0.3|21|6.5|0.15|1 boule=55
Sorbet|sucre|120|0.4|29|0.1|0.8|27|0|0.02|1 boule=55
Mousse au chocolat|sucre|215|5|26|9.5|1.8|23|6|0.2|1 pot=60
Crème dessert|sucre|130|3|20|4.2|0.6|16.5|2.7|0.15|1 pot=125
Bonbons gélifiés|sucre|340|6|78|0.1|0.2|58|0.1|0.1|5 pièces=25
Barre de céréales|sucre|405|6|68|11|5|27|4.5|0.4|1 barre=25
Chips|snack|540|6|50|34|4.5|0.7|3|1.3|1 petit paquet=30
Pop-corn salé|snack|470|8.5|51|24|10|1|3|1.8|1 bol=30
Biscuits apéritif|snack|500|9|62|23|3|5|4|2|1 poignée=30
Olives vertes|snack|150|1.2|0.8|15.5|3.3|0.3|2.2|3.5|10 pièces=40
Pizza margherita|plat|235|10|31|7.5|2|3|3.8|1.2|1/2 pizza=180;1 pizza=360
Pizza jambon-fromage|plat|240|11|29|8.5|1.9|3|3.9|1.4|1/2 pizza=190;1 pizza=380
Lasagnes à la bolognaise|plat|145|7.5|13|6.8|1.4|3|3.2|0.8|1 part=300
Spaghetti bolognaise|plat|135|6.8|17.5|3.8|1.6|2.5|1.3|0.6|1 assiette=350
Pâtes carbonara|plat|195|8|21|8.6|1.1|1|4|0.9|1 assiette=320
Hachis parmentier|plat|125|6.8|11|5.8|1.4|1|2.8|0.7|1 part=300
Quiche lorraine|plat|290|9.5|19|19.5|1.2|1.8|9.5|1.2|1 part=150
Couscous au poulet|plat|125|7.5|14|4|1.9|2|0.9|0.6|1 assiette=400
Chili con carne|plat|110|8|9|4.3|3|2|1.6|0.7|1 assiette=350
Curry de poulet et riz|plat|140|7.8|17|4.3|1|1.5|1.9|0.7|1 assiette=380
Riz cantonais|plat|160|5|23|5|1.1|0.8|0.9|0.9|1 assiette=250
Burger classique|plat|255|13|24|11.5|1.5|5|4.8|1.2|1 burger=220
Kebab avec frites|plat|235|10.5|22|11.5|1.9|2|2.7|1.1|1 menu=500
Kebab sans frites|plat|220|12.5|20|9.8|1.5|2|2.8|1.2|1 kebab=350
Tacos français|plat|225|10.5|23|10|1.5|2|3.6|1.3|1 taille M=400
Sandwich jambon-beurre|plat|270|11.5|34|9.5|2|2|5.5|1.7|1 sandwich=210
Sandwich poulet-crudités|plat|220|10.5|27|7.5|2|2.5|1|1.3|1 sandwich=230
Croque-monsieur|plat|275|14|24|13.5|1.4|3|7|1.7|1 pièce=130
Panini fromage-jambon|plat|255|12.5|30|9.3|1.8|2.5|4.7|1.6|1 pièce=200
Salade César au poulet|plat|165|10.5|6.5|10.8|1|1.3|2.2|0.9|1 assiette=300
Taboulé|plat|155|3.6|22|5.6|2|2.5|0.8|0.9|1 bol=200
Sushi au saumon|plat|165|7|26|3.5|0.6|3|0.7|0.9|6 pièces=180
Maki|plat|150|4.5|28|2|0.9|4|0.4|0.9|6 pièces=130
Nem|plat|225|8|22|11.4|1.5|2|2.2|1.1|1 pièce=60
Blanquette de veau|plat|120|10.5|4|6.8|0.7|1|3.5|0.7|1 assiette=300
Gratin dauphinois|plat|140|3.2|13|8.3|1.3|1.5|5.2|0.7|1 part=200
Eau|boisson|0|0|0|0|0|0|0|0|1 verre=250;1 bouteille=500
Café noir|boisson|2|0.2|0.2|0|0|0|0|0|1 tasse=100
Café au lait|boisson|26|1.8|2.6|0.9|0|2.6|0.6|0.05|1 bol=250
Cappuccino|boisson|38|2|3.3|1.9|0|3.3|1.2|0.06|1 tasse=180
Thé|boisson|1|0|0.2|0|0|0|0|0|1 tasse=250
Chocolat chaud|boisson|75|3.4|10|2.3|0.5|9.5|1.4|0.1|1 bol=250
Jus d’orange|boisson|43|0.7|9.2|0.1|0.4|8.6|0|0|1 verre=200
Jus de pomme|boisson|45|0.1|10.8|0.1|0.1|10.2|0|0|1 verre=200
Soda au cola|boisson|42|0|10.6|0|0|10.6|0|0|1 canette=330;1 verre=250
Soda au cola sans sucre|boisson|0|0|0|0|0|0|0|0.02|1 canette=330
Limonade|boisson|38|0|9.5|0|0|9.4|0|0|1 verre=250
Thé glacé|boisson|28|0|6.8|0|0|6.7|0|0.01|1 canette=330
Boisson énergisante|boisson|46|0|11|0|0|11|0|0.1|1 canette=250
Sirop dilué|boisson|32|0|8|0|0|8|0|0|1 verre=250
Smoothie aux fruits|boisson|55|0.6|12|0.2|1|11|0|0|1 bouteille=250
Eau de coco|boisson|19|0.3|4.2|0.1|0.2|3.8|0|0.1|1 brique=330
Bière blonde|boisson|43|0.4|3|0|0|0.2|0|0.01|1 demi=250
Vin rouge|boisson|80|0.1|0.5|0|0|0.3|0|0.01|1 verre=125
Vin blanc sec|boisson|76|0.1|0.8|0|0|0.6|0|0.01|1 verre=125
Protéine de lait en poudre|snack|385|77|7|5.5|1|5|3.3|0.5|1 dose=30
`;
const CLES = ['k', 'p', 'g', 'l', 'f', 's', 'sa', 'se'];
export const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/gi, 'oe').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const ALIMENTS = BRUT.trim().split('\n').map(ligne => {
  const c = ligne.split('|');
  return {
    ref: 'b:' + slug(c[0]), nom: c[0], cat: c[1], u: c[1] === 'boisson' ? 'ml' : 'g', source: 'base',
    n: Object.fromEntries(CLES.map((k, i) => [k, Number(c[i + 2])])),
    portions: c[10].split(';').map(p => { const [nom, q] = p.split('='); return { nom, q: Number(q) }; }),
  };
});
const index = new Map(ALIMENTS.map(a => [a.ref, a]));
export const parRef = ref => index.get(ref);
export const parNom = nom => index.get('b:' + slug(nom));
/** Couleur dominante, pour dessiner les assiettes des recettes. */
export const COULEUR_CAT = { fruit: '#E9803A', legume: '#5FA052', feculent: '#E8CF95', pain: '#C98E4F', viande: '#B5654A', poisson: '#F0957A', oeuf: '#F6C445', laitier: '#F4ECDD', legumineuse: '#A67C45', noix: '#8E6239', gras: '#D9C24A', sauce: '#C4472F', sucre: '#6B4030', snack: '#DDB064', plat: '#C77F4B', boisson: '#9CC4DD' };
export const COULEUR = { 'Banane': '#F3DB7A', 'Fraise': '#D93A3F', 'Framboise': '#CF3B62', 'Myrtille': '#4C4E8C', 'Avocat': '#A8C26A', 'Citron': '#F2DC4E', 'Pomme': '#D9E08A', 'Carotte': '#EE8432', 'Tomate': '#DD4632', 'Tomates cerises': '#DD4632', 'Poivron rouge': '#D0372C', 'Courge butternut': '#EFA044', 'Potiron': '#EC8B2E', 'Patate douce cuite': '#E9813B', 'Aubergine': '#5B3A63', 'Oignon': '#E6D5C3', 'Champignon de Paris': '#CDB69B', 'Chou-fleur': '#F1E9D2', 'Chou rouge': '#7F3F7E', 'Maïs doux': '#F4CE46', 'Poulet, blanc cru': '#E3B98A', 'Poulet, blanc cuit': '#E3B98A', 'Dinde, escalope cuite': '#E3B98A', 'Cabillaud cuit': '#F3EADF', 'Thon au naturel': '#D9A48F', 'Lentilles corail crues': '#EB8B4C', 'Haricots rouges cuits': '#8B3035', 'Tofu nature': '#F0E6CE', 'Radis': '#D8336B', 'Gingembre frais': '#E3C98C', 'Sauce soja': '#4A2A1E', 'Pesto vert': '#6C8F3A', 'Lait de coco': '#F6F1E8', 'Ail': '#EFE4CF' };
export const couleurDe = a => COULEUR[a.nom] || COULEUR_CAT[a.cat] || '#CDB69B';
