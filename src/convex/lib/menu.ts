import type { DayPlan, Meal } from "../shared";
import { JOURS, JOURS_LABEL, MEAL_ID, TYPE_KEYS } from "../shared";

export type { DayPlan, Meal } from "../shared";

/** Build a Meal object — same helper as the prototype. */
function meal(
  jour: string,
  type: Meal["type"],
  nom: string,
  temps: string,
  condiments: Meal["condiments"],
  etapes: string[],
  bienfaits: Meal["bienfaits"],
  lien: string,
  cal: number,
  macros: Meal["macros"],
): Meal {
  return {
    jour,
    type,
    id: MEAL_ID(jour, type),
    nom,
    temps_preparation: temps,
    condiments,
    etapes,
    bienfaits,
    lien_objectif: lien,
    calories_approx: cal,
    macros,
  };
}

/** The curated week from the Nutrika prototype — used as fallback when the
 *  DeepSeek generation is not configured or fails. */
const FALLBACK_DAYS: DayPlan[] = [
  {
    jour: "lundi",
    jourLabel: "Lundi",
    jus: { nom: "Jus de gingembre-citron-menthe" },
    meals: [
      meal(
        "lundi",
        "petit_dejeuner",
        "Bouillie de mil au gingembre et citron",
        "15 min",
        [
          { nom: "Farine de mil", quantite: "80 g" },
          { nom: "Gingembre frais", quantite: "1 c. à café" },
          { nom: "Citron", quantite: "1/2" },
          { nom: "Miel", quantite: "1 c. à soupe" },
          { nom: "Eau", quantite: "40 cl" },
        ],
        [
          "Délayer la farine de mil dans un peu d'eau froide.",
          "Porter le reste de l'eau à ébullition avec le gingembre râpé.",
          "Verser le mélange de mil en remuant sans cesse.",
          "Laisser cuire 5 minutes à feu doux jusqu'à épaississement.",
          "Retirer du feu, ajouter le jus de citron et le miel.",
          "Servir chaud dans un bol.",
        ],
        [
          { titre: "Énergie durable", description: "Le mil libère son énergie lentement, idéal pour tenir jusqu'au déjeuner." },
          { titre: "Digestion", description: "Le gingembre stimule la digestion dès le matin." },
        ],
        "Un petit-déjeuner rassasiant à index glycémique modéré, parfait pour la perte de poids.",
        320,
        { glucides_g: 52, proteines_g: 8, lipides_g: 5 },
      ),
      meal(
        "lundi",
        "dejeuner",
        "Riz au gras aux légumes du marché",
        "40 min",
        [
          { nom: "Riz", quantite: "150 g" },
          { nom: "Carotte", quantite: "1" },
          { nom: "Chou", quantite: "100 g" },
          { nom: "Tomate fraîche", quantite: "2" },
          { nom: "Oignon", quantite: "1" },
          { nom: "Huile végétale", quantite: "1 c. à soupe" },
        ],
        [
          "Faire revenir l'oignon émincé dans l'huile.",
          "Ajouter la tomate concassée et laisser mijoter 5 minutes.",
          "Incorporer le riz lavé et bien enrober de sauce.",
          "Ajouter les légumes coupés en morceaux.",
          "Couvrir d'eau et laisser cuire à feu doux 25 minutes.",
          "Vérifier la cuisson du riz et rectifier l'assaisonnement.",
        ],
        [
          { titre: "Fibres et vitamines", description: "Les légumes du marché apportent des fibres qui prolongent la satiété." },
          { titre: "Portion maîtrisée", description: "Une quantité de riz ajustée pour rester dans ton objectif calorique." },
        ],
        "Un déjeuner complet et coloré, pensé pour une portion adaptée à ton objectif de perte.",
        620,
        { glucides_g: 98, proteines_g: 14, lipides_g: 14 },
      ),
      meal(
        "lundi",
        "diner",
        "Soupe légère de gombo au poisson fumé",
        "25 min",
        [
          { nom: "Gombo", quantite: "200 g" },
          { nom: "Poisson fumé", quantite: "100 g" },
          { nom: "Piment", quantite: "1/2" },
          { nom: "Ail", quantite: "2 gousses" },
          { nom: "Bouillon de légumes", quantite: "50 cl" },
        ],
        [
          "Couper le gombo en fines rondelles.",
          "Émietter le poisson fumé en retirant les arêtes.",
          "Faire revenir l'ail et le piment dans un fond d'huile.",
          "Ajouter le bouillon et porter à frémissement.",
          "Incorporer le gombo et le poisson, laisser cuire 10 minutes.",
          "Servir bien chaud en soupe légère.",
        ],
        [
          { titre: "Léger le soir", description: "Une soupe peu calorique qui n'alourdit pas la digestion nocturne." },
          { titre: "Protéines maigres", description: "Le poisson fumé apporte des protéines sans excès de gras." },
        ],
        "Un dîner léger en calories mais riche en saveurs, idéal en fin de journée pour ton objectif.",
        280,
        { glucides_g: 14, proteines_g: 24, lipides_g: 10 },
      ),
    ],
  },
  {
    jour: "mardi",
    jourLabel: "Mardi",
    jus: { nom: "Bissap glacé" },
    meals: [
      meal(
        "mardi",
        "petit_dejeuner",
        "Akassa tiède au lait de soja et miel",
        "10 min",
        [
          { nom: "Akassa", quantite: "150 g" },
          { nom: "Lait de soja", quantite: "20 cl" },
          { nom: "Miel", quantite: "1 c. à soupe" },
          { nom: "Cannelle", quantite: "1 pincée" },
        ],
        [
          "Couper l'akassa en morceaux dans un bol.",
          "Tiédir le lait de soja dans une petite casserole.",
          "Verser le lait tiède sur l'akassa.",
          "Ajouter le miel et mélanger délicatement.",
          "Saupoudrer de cannelle avant de servir.",
        ],
        [
          { titre: "Sans lactose", description: "Le lait de soja convient si tu digères mal le lait animal." },
          { titre: "Énergie douce", description: "Un petit-déjeuner qui évite les pics de glycémie du matin." },
        ],
        "Une base fermentée traditionnelle, légère et rassasiante pour bien démarrer.",
        290,
        { glucides_g: 48, proteines_g: 9, lipides_g: 6 },
      ),
      meal(
        "mardi",
        "dejeuner",
        "Gboma dessi (épinards sauce poisson)",
        "35 min",
        [
          { nom: "Épinards locaux", quantite: "300 g" },
          { nom: "Poisson frais", quantite: "150 g" },
          { nom: "Huile de palme rouge", quantite: "1 c. à soupe" },
          { nom: "Oignon", quantite: "1" },
          { nom: "Piment", quantite: "1" },
          { nom: "Pâte d'arachide", quantite: "1 c. à soupe" },
        ],
        [
          "Laver et ciseler finement les épinards.",
          "Faire revenir l'oignon dans l'huile de palme.",
          "Ajouter le poisson coupé en morceaux et saisir.",
          "Incorporer la pâte d'arachide diluée dans un peu d'eau.",
          "Ajouter les épinards et laisser mijoter 15 minutes.",
          "Assaisonner avec le piment et servir.",
        ],
        [
          { titre: "Fer et magnésium", description: "Les épinards locaux sont riches en minéraux essentiels." },
          { titre: "Protéines complètes", description: "Le poisson associé aux légumes verts soutient la satiété." },
        ],
        "Un plat traditionnel riche en fer, parfait pour l'énergie du milieu de journée.",
        640,
        { glucides_g: 24, proteines_g: 38, lipides_g: 32 },
      ),
      meal(
        "mardi",
        "diner",
        "Haricots en sauce tomate aux herbes",
        "30 min",
        [
          { nom: "Haricots niébé", quantite: "150 g" },
          { nom: "Tomate fraîche", quantite: "3" },
          { nom: "Basilic africain", quantite: "1 bouquet" },
          { nom: "Oignon", quantite: "1" },
          { nom: "Ail", quantite: "1 gousse" },
        ],
        [
          "Faire cuire les haricots niébé jusqu'à tendreté.",
          "Préparer une sauce avec tomate, oignon et ail mixés.",
          "Faire revenir la sauce 10 minutes à feu moyen.",
          "Ajouter les haricots égouttés à la sauce.",
          "Laisser mijoter 5 minutes en remuant.",
          "Ciseler le basilic africain frais par-dessus avant de servir.",
        ],
        [
          { titre: "Protéines végétales", description: "Les haricots niébé rassasient sans excès de matières grasses." },
          { titre: "Fibres digestives", description: "Un dîner riche en fibres qui favorise le transit." },
        ],
        "Un dîner végétal riche en protéines, léger et sans excès de gras du soir.",
        360,
        { glucides_g: 44, proteines_g: 18, lipides_g: 8 },
      ),
    ],
  },
  {
    jour: "mercredi",
    jourLabel: "Mercredi",
    jus: { nom: "Jus de tamarin sucré" },
    meals: [
      meal(
        "mercredi",
        "petit_dejeuner",
        "Pain complet à l'avocat et tomate",
        "10 min",
        [
          { nom: "Pain complet", quantite: "2 tranches" },
          { nom: "Avocat", quantite: "1/2" },
          { nom: "Tomate", quantite: "1" },
          { nom: "Citron", quantite: "quelques gouttes" },
          { nom: "Sel", quantite: "1 pincée" },
        ],
        [
          "Écraser l'avocat à la fourchette avec le citron et le sel.",
          "Toaster légèrement les tranches de pain complet.",
          "Étaler l'avocat écrasé sur le pain.",
          "Ajouter des rondelles de tomate fraîche par-dessus.",
          "Servir immédiatement.",
        ],
        [
          { titre: "Bonnes graisses", description: "L'avocat apporte des graisses insaturées qui rassasient longtemps." },
          { titre: "Fibres du matin", description: "Le pain complet stabilise la glycémie mieux qu'un pain blanc." },
        ],
        "Un petit-déjeuner moderne et rassasiant, riche en bonnes graisses pour tenir la matinée.",
        340,
        { glucides_g: 38, proteines_g: 8, lipides_g: 16 },
      ),
      meal(
        "mercredi",
        "dejeuner",
        "Sauce arachide au poulet avec igname pilée",
        "45 min",
        [
          { nom: "Poulet", quantite: "150 g" },
          { nom: "Pâte d'arachide", quantite: "2 c. à soupe" },
          { nom: "Igname", quantite: "250 g" },
          { nom: "Tomate", quantite: "2" },
          { nom: "Oignon", quantite: "1" },
        ],
        [
          "Faire bouillir l'igname jusqu'à tendreté puis piler.",
          "Faire dorer le poulet dans une cocotte.",
          "Ajouter oignon et tomate mixés, laisser réduire.",
          "Incorporer la pâte d'arachide diluée dans l'eau.",
          "Laisser mijoter 20 minutes à couvert.",
          "Servir la sauce chaude avec l'igname pilée.",
        ],
        [
          { titre: "Énergie et satiété", description: "L'igname apporte des glucides complexes qui calent durablement." },
          { titre: "Protéines animales", description: "Le poulet complète l'apport protéique de la journée." },
        ],
        "Un grand classique généreux, à portion ajustée pour respecter ton objectif calorique.",
        720,
        { glucides_g: 70, proteines_g: 32, lipides_g: 28 },
      ),
      meal(
        "mercredi",
        "diner",
        "Légumes sautés au tofu et gingembre",
        "20 min",
        [
          { nom: "Tofu", quantite: "150 g" },
          { nom: "Chou", quantite: "100 g" },
          { nom: "Carotte", quantite: "1" },
          { nom: "Gingembre", quantite: "1 c. à café" },
          { nom: "Sauce soja", quantite: "1 c. à soupe" },
        ],
        [
          "Couper le tofu en cubes et le faire dorer à la poêle.",
          "Réserver le tofu et faire sauter les légumes émincés.",
          "Ajouter le gingembre râpé et la sauce soja.",
          "Remettre le tofu dans la poêle et bien mélanger.",
          "Faire sauter 3 minutes à feu vif.",
          "Servir immédiatement, bien chaud.",
        ],
        [
          { titre: "Protéines végétales légères", description: "Le tofu comble sans alourdir le dîner." },
          { titre: "Digestion facilitée", description: "Le gingembre facilite la digestion en soirée." },
        ],
        "Un dîner végétarien léger et riche en protéines, adapté à ton objectif de perte.",
        310,
        { glucides_g: 18, proteines_g: 20, lipides_g: 16 },
      ),
    ],
  },
  {
    jour: "jeudi",
    jourLabel: "Jeudi",
    jus: { nom: "Smoothie baobab-mangue" },
    meals: [
      meal(
        "jeudi",
        "petit_dejeuner",
        "Haricots sautés aux épices du matin",
        "20 min",
        [
          { nom: "Haricots niébé cuits", quantite: "150 g" },
          { nom: "Oignon", quantite: "1/2" },
          { nom: "Curcuma", quantite: "1 c. à café" },
          { nom: "Huile", quantite: "1 c. à café" },
        ],
        [
          "Faire chauffer l'huile et y dorer l'oignon émincé.",
          "Ajouter le curcuma et bien mélanger.",
          "Incorporer les haricots niébé déjà cuits.",
          "Faire sauter 5 minutes en écrasant légèrement.",
          "Servir chaud, éventuellement avec un peu de piment.",
        ],
        [
          { titre: "Protéines dès le matin", description: "Un petit-déjeuner salé riche en protéines végétales." },
          { titre: "Anti-inflammatoire", description: "Le curcuma apporte ses propriétés dès le début de journée." },
        ],
        "Un petit-déjeuner salé et protéiné qui limite les fringales avant midi.",
        330,
        { glucides_g: 40, proteines_g: 16, lipides_g: 8 },
      ),
      meal(
        "jeudi",
        "dejeuner",
        "Attiéké au poisson braisé sauce piment doux",
        "35 min",
        [
          { nom: "Attiéké", quantite: "200 g" },
          { nom: "Poisson entier", quantite: "~200 g" },
          { nom: "Piment doux", quantite: "1" },
          { nom: "Tomate", quantite: "1" },
          { nom: "Oignon", quantite: "1" },
        ],
        [
          "Assaisonner le poisson et le braiser au four ou à la poêle.",
          "Préparer une sauce avec tomate, oignon et piment doux mixés.",
          "Faire réduire la sauce 10 minutes.",
          "Réchauffer l'attiéké à la vapeur.",
          "Napper le poisson braisé de sauce piment doux.",
          "Servir avec l'attiéké chaud.",
        ],
        [
          { titre: "Glucides à faible index", description: "L'attiéké fermenté est plus doux pour la glycémie que le riz blanc." },
          { titre: "Protéines maigres", description: "Le poisson braisé sans excès d'huile reste peu calorique." },
        ],
        "Un plat emblématique allégé en matière grasse, calibré pour ton déjeuner.",
        680,
        { glucides_g: 82, proteines_g: 36, lipides_g: 18 },
      ),
      meal(
        "jeudi",
        "diner",
        "Velouté de patate douce au lait de coco",
        "25 min",
        [
          { nom: "Patate douce", quantite: "300 g" },
          { nom: "Lait de coco léger", quantite: "15 cl" },
          { nom: "Oignon", quantite: "1/2" },
          { nom: "Gingembre", quantite: "1 c. à café" },
        ],
        [
          "Éplucher et couper la patate douce en dés.",
          "Faire cuire dans l'eau avec l'oignon jusqu'à tendreté.",
          "Mixer avec le lait de coco jusqu'à obtenir un velouté lisse.",
          "Ajouter le gingembre râpé et réchauffer 2 minutes.",
          "Rectifier l'assaisonnement et servir chaud.",
        ],
        [
          { titre: "Douceur sans sucre ajouté", description: "La patate douce sucre naturellement le velouté." },
          { titre: "Léger le soir", description: "Une texture liquide facile à digérer avant de dormir." },
        ],
        "Un velouté réconfortant et peu calorique pour terminer la journée en douceur.",
        290,
        { glucides_g: 42, proteines_g: 5, lipides_g: 9 },
      ),
    ],
  },
  {
    jour: "vendredi",
    jourLabel: "Vendredi",
    jus: { nom: "Jus de pastèque-gingembre" },
    meals: [
      meal(
        "vendredi",
        "petit_dejeuner",
        "Smoothie baobab-banane et flocons d'avoine",
        "8 min",
        [
          { nom: "Poudre de baobab", quantite: "1 c. à soupe" },
          { nom: "Banane", quantite: "1" },
          { nom: "Flocons d'avoine", quantite: "30 g" },
          { nom: "Lait de soja", quantite: "20 cl" },
        ],
        [
          "Placer tous les ingrédients dans un blender.",
          "Mixer jusqu'à obtenir une texture lisse.",
          "Ajouter un peu d'eau si le smoothie est trop épais.",
          "Verser dans un grand verre.",
          "Servir frais immédiatement.",
        ],
        [
          { titre: "Vitamine C naturelle", description: "Le baobab est une excellente source de vitamine C locale." },
          { titre: "Satiété prolongée", description: "Les flocons d'avoine ralentissent la digestion des sucres." },
        ],
        "Un smoothie complet et rafraîchissant, parfait pour un matin actif.",
        310,
        { glucides_g: 54, proteines_g: 10, lipides_g: 5 },
      ),
      meal(
        "vendredi",
        "dejeuner",
        "Fonio aux légumes et poulet effiloché",
        "30 min",
        [
          { nom: "Fonio", quantite: "150 g" },
          { nom: "Poulet effiloché", quantite: "120 g" },
          { nom: "Carotte", quantite: "1" },
          { nom: "Petits pois", quantite: "80 g" },
          { nom: "Oignon", quantite: "1/2" },
        ],
        [
          "Cuire le fonio à la vapeur pendant 5 minutes.",
          "Faire revenir l'oignon et les légumes coupés en dés.",
          "Ajouter le poulet déjà cuit et effiloché.",
          "Incorporer le fonio cuit et bien mélanger.",
          "Assaisonner légèrement et faire sauter 3 minutes.",
          "Servir chaud.",
        ],
        [
          { titre: "Céréale locale légère", description: "Le fonio est une céréale peu calorique et riche en fibres." },
          { titre: "Protéines maigres", description: "Le poulet effiloché limite les matières grasses du plat." },
        ],
        "Un déjeuner équilibré à base de céréale locale, parfaitement calibré pour ton objectif.",
        610,
        { glucides_g: 76, proteines_g: 34, lipides_g: 12 },
      ),
      meal(
        "vendredi",
        "diner",
        "Tilapia en papillote aux herbes et citron",
        "30 min",
        [
          { nom: "Tilapia", quantite: "180 g" },
          { nom: "Citron", quantite: "1" },
          { nom: "Herbes fraîches", quantite: "1 bouquet" },
          { nom: "Ail", quantite: "1 gousse" },
        ],
        [
          "Préchauffer le four à 200°C.",
          "Déposer le tilapia sur une feuille de papier cuisson.",
          "Ajouter rondelles de citron, herbes et ail émincé.",
          "Fermer la papillote hermétiquement.",
          "Cuire au four 20 minutes.",
          "Ouvrir délicatement et servir chaud.",
        ],
        [
          { titre: "Cuisson sans matière grasse", description: "La papillote conserve les saveurs sans ajout d'huile." },
          { titre: "Oméga-3", description: "Le poisson blanc apporte des acides gras bénéfiques." },
        ],
        "Un dîner très léger en calories, riche en protéines pour la récupération de la nuit.",
        260,
        { glucides_g: 6, proteines_g: 32, lipides_g: 10 },
      ),
    ],
  },
  {
    jour: "samedi",
    jourLabel: "Samedi",
    jus: { nom: "Infusion froide de kinkeliba-citron" },
    meals: [
      meal(
        "samedi",
        "petit_dejeuner",
        "Œufs brouillés aux épinards et tomate",
        "12 min",
        [
          { nom: "Œufs", quantite: "2" },
          { nom: "Épinards", quantite: "80 g" },
          { nom: "Tomate", quantite: "1" },
          { nom: "Huile", quantite: "1 c. à café" },
        ],
        [
          "Faire revenir les épinards ciselés dans l'huile.",
          "Ajouter la tomate coupée en petits dés.",
          "Battre les œufs et les verser dans la poêle.",
          "Remuer doucement jusqu'à cuisson souhaitée.",
          "Assaisonner et servir immédiatement.",
        ],
        [
          { titre: "Protéines complètes", description: "Les œufs apportent tous les acides aminés essentiels." },
          { titre: "Légumes dès le matin", description: "Une bonne façon de démarrer avec des fibres et minéraux." },
        ],
        "Un petit-déjeuner riche en protéines qui limite les fringales de la matinée.",
        300,
        { glucides_g: 8, proteines_g: 18, lipides_g: 20 },
      ),
      meal(
        "samedi",
        "dejeuner",
        "Ragoût de plantain mûr aux haricots rouges",
        "35 min",
        [
          { nom: "Plantain mûr", quantite: "2" },
          { nom: "Haricots rouges cuits", quantite: "150 g" },
          { nom: "Tomate", quantite: "2" },
          { nom: "Oignon", quantite: "1" },
          { nom: "Huile", quantite: "1 c. à soupe" },
        ],
        [
          "Couper le plantain mûr en rondelles épaisses.",
          "Faire revenir l'oignon dans l'huile jusqu'à transparence.",
          "Ajouter la tomate concassée et laisser réduire.",
          "Incorporer le plantain et les haricots rouges.",
          "Laisser mijoter à couvert 15 minutes.",
          "Servir chaud dans un plat creux.",
        ],
        [
          { titre: "Sucres naturels", description: "Le plantain mûr apporte une douceur naturelle sans sucre ajouté." },
          { titre: "Fibres rassasiantes", description: "Les haricots rouges prolongent la sensation de satiété." },
        ],
        "Un déjeuner végétal généreux et coloré, parfaitement dosé pour ton objectif du jour.",
        640,
        { glucides_g: 96, proteines_g: 20, lipides_g: 14 },
      ),
      meal(
        "samedi",
        "diner",
        "Salade de fonio tiède aux légumes croquants",
        "20 min",
        [
          { nom: "Fonio", quantite: "120 g" },
          { nom: "Concombre", quantite: "1" },
          { nom: "Poivron", quantite: "1" },
          { nom: "Citron", quantite: "1/2" },
          { nom: "Huile d'olive", quantite: "1 c. à café" },
        ],
        [
          "Cuire le fonio à la vapeur puis laisser tiédir.",
          "Couper le concombre et le poivron en petits dés.",
          "Mélanger le fonio tiède avec les légumes croquants.",
          "Assaisonner avec citron, huile d'olive et sel.",
          "Servir tiède ou frais selon la préférence.",
        ],
        [
          { titre: "Léger et croquant", description: "Une salade fraîche qui reste digeste en soirée." },
          { titre: "Faible en calories", description: "Un dîner peu calorique idéal en fin de semaine." },
        ],
        "Une salade fraîche et légère pour un dîner de fin de semaine sans excès.",
        280,
        { glucides_g: 46, proteines_g: 8, lipides_g: 6 },
      ),
    ],
  },
  {
    jour: "dimanche",
    jourLabel: "Dimanche",
    jus: { nom: "Jus d'ananas-menthe-concombre" },
    meals: [
      meal(
        "dimanche",
        "petit_dejeuner",
        "Porridge de sorgho au lait et cannelle",
        "15 min",
        [
          { nom: "Farine de sorgho", quantite: "80 g" },
          { nom: "Lait", quantite: "25 cl" },
          { nom: "Cannelle", quantite: "1 pincée" },
          { nom: "Miel", quantite: "1 c. à soupe" },
        ],
        [
          "Délayer la farine de sorgho dans un peu de lait froid.",
          "Faire chauffer le reste du lait dans une casserole.",
          "Verser le mélange en remuant continuellement.",
          "Laisser épaissir à feu doux pendant 5 minutes.",
          "Ajouter la cannelle et le miel avant de servir.",
        ],
        [
          { titre: "Céréale ancienne", description: "Le sorgho est riche en fibres et sans gluten." },
          { titre: "Réconfort du dimanche", description: "Un petit-déjeuner chaud et apaisant pour bien commencer la semaine." },
        ],
        "Un petit-déjeuner chaleureux à base de céréale locale, parfait pour un dimanche calme.",
        320,
        { glucides_g: 50, proteines_g: 9, lipides_g: 7 },
      ),
      meal(
        "dimanche",
        "dejeuner",
        "Poulet yassa allégé aux oignons et citron",
        "40 min",
        [
          { nom: "Poulet", quantite: "180 g" },
          { nom: "Oignon", quantite: "3" },
          { nom: "Citron", quantite: "2" },
          { nom: "Moutarde", quantite: "1 c. à café" },
          { nom: "Riz", quantite: "100 g" },
        ],
        [
          "Mariner le poulet dans citron, moutarde et oignons émincés.",
          "Laisser reposer la marinade au moins 30 minutes.",
          "Faire dorer le poulet puis réserver.",
          "Faire caraméliser doucement les oignons de la marinade.",
          "Remettre le poulet et laisser mijoter 15 minutes.",
          "Servir avec une petite portion de riz.",
        ],
        [
          { titre: "Marinade sans excès d'huile", description: "Le citron attendrit le poulet sans ajouter de matière grasse." },
          { titre: "Repas dominical équilibré", description: "Une portion de riz ajustée pour respecter ton objectif." },
        ],
        "Un classique dominical revisité en version allégée, adapté à ton objectif de perte.",
        700,
        { glucides_g: 62, proteines_g: 40, lipides_g: 22 },
      ),
      meal(
        "dimanche",
        "diner",
        "Potage de lentilles aux épices africaines",
        "30 min",
        [
          { nom: "Lentilles corail", quantite: "150 g" },
          { nom: "Oignon", quantite: "1" },
          { nom: "Cumin", quantite: "1 c. à café" },
          { nom: "Piment", quantite: "1/2" },
          { nom: "Bouillon de légumes", quantite: "50 cl" },
        ],
        [
          "Faire revenir l'oignon avec le cumin et le piment.",
          "Ajouter les lentilles corail rincées.",
          "Verser le bouillon de légumes chaud.",
          "Laisser mijoter 20 minutes jusqu'à tendreté des lentilles.",
          "Mixer partiellement pour une texture onctueuse.",
          "Servir chaud pour clore la semaine en douceur.",
        ],
        [
          { titre: "Protéines végétales", description: "Les lentilles corail sont riches en protéines et pauvres en gras." },
          { titre: "Fin de semaine légère", description: "Un dîner peu calorique pour bien préparer la semaine suivante." },
        ],
        "Un potage réconfortant et léger pour terminer la semaine sur une note saine.",
        310,
        { glucides_g: 44, proteines_g: 18, lipides_g: 5 },
      ),
    ],
  },
];

/** Normalize AI-generated JSON into the exact prototype DayPlan structure. */
export function normalizeDays(input: unknown): DayPlan[] {
  if (!input || typeof input !== "object") throw new Error("Réponse IA invalide");
  const raw = (input as { jours?: unknown }).jours;
  if (!Array.isArray(raw) || raw.length !== 7) throw new Error("Le menu doit contenir 7 jours");

  return raw.map((day: any, idx: number): DayPlan => {
    const jour = JOURS[idx];
    if (!day || typeof day !== "object") throw new Error(`Jour ${jour} invalide`);
    const jus = day.jus && typeof day.jus.nom === "string" ? { nom: day.jus.nom } : { nom: "Jus du jour" };
    const repas = Array.isArray(day.repas) ? day.repas : [];
    if (repas.length !== 3) throw new Error(`Jour ${jour} : 3 repas requis`);

    const meals: Meal[] = repas.map((m: any, i: number) => {
      const type = TYPE_KEYS[i];
      if (!m || typeof m.nom !== "string") throw new Error(`Repas invalide (${jour})`);
      const condiments = Array.isArray(m.condiments)
        ? m.condiments
            .filter((c: any) => c && typeof c.nom === "string")
            .map((c: any) => ({ nom: c.nom, quantite: String(c.quantite ?? "") }))
        : [];
      const etapes = Array.isArray(m.etapes) ? m.etapes.map((e: any) => String(e)).filter(Boolean) : [];
      const bienfaits = Array.isArray(m.bienfaits)
        ? m.bienfaits
            .filter((b: any) => b && typeof b.titre === "string")
            .map((b: any) => ({ titre: b.titre, description: String(b.description ?? "") }))
        : [];
      if (condiments.length === 0) throw new Error(`Condiments manquants (${jour})`);
      if (etapes.length < 2) throw new Error(`Étapes manquantes (${jour})`);
      if (bienfaits.length === 0) throw new Error(`Bienfaits manquants (${jour})`);
      const cal = Number(m.calories_approx);
      if (!Number.isFinite(cal)) throw new Error(`Calories invalides (${jour})`);
      const macros = {
        glucides_g: Number(m.macros?.glucides_g) || 0,
        proteines_g: Number(m.macros?.proteines_g) || 0,
        lipides_g: Number(m.macros?.lipides_g) || 0,
      };
      return meal(jour, type, m.nom, String(m.temps_preparation ?? "30 min"), condiments, etapes, bienfaits, String(m.lien_objectif ?? ""), cal, macros);
    });

    return { jour, jourLabel: JOURS_LABEL[jour], jus, meals };
  });
}

/* ---------------- Exclusion-aware fallback ---------------- */

/** Neutral meal specs used to fill a day when the user excludes too many
 *  fallback dishes. Filtered by the same exclusions before being used. */
type SafeMealSpec = {
  type: Meal["type"];
  nom: string;
  temps: string;
  condiments: Meal["condiments"];
  etapes: string[];
  bienfaits: Meal["bienfaits"];
  lien: string;
  cal: number;
  macros: Meal["macros"];
};

const SAFE_MEALS: SafeMealSpec[] = [
  {
    type: "petit_dejeuner",
    nom: "Bouillie de mil à la cannelle",
    temps: "15 min",
    condiments: [
      { nom: "Farine de mil", quantite: "80 g" },
      { nom: "Cannelle", quantite: "1 pincée" },
      { nom: "Eau", quantite: "40 cl" },
    ],
    etapes: [
      "Délayer la farine de mil dans un peu d'eau froide.",
      "Porter le reste de l'eau à ébullition.",
      "Verser le mélange de mil en remuant sans cesse.",
      "Laisser cuire 5 minutes à feu doux.",
      "Saupoudrer de cannelle et servir chaud.",
    ],
    bienfaits: [
      { titre: "Énergie durable", description: "Le mil libère son énergie lentement, idéal pour tenir jusqu'au déjeuner." },
      { titre: "Simple et digeste", description: "Une recette de base qui convient à presque tous les régimes." },
    ],
    lien: "Un petit-déjeuner rassasiant et neutre, adapté à tes exclusions.",
    cal: 300,
    macros: { glucides_g: 52, proteines_g: 7, lipides_g: 5 },
  },
  {
    type: "petit_dejeuner",
    nom: "Tapioca à la mangue fraîche",
    temps: "15 min",
    condiments: [
      { nom: "Perles de tapioca", quantite: "60 g" },
      { nom: "Mangue fraîche", quantite: "1/2" },
      { nom: "Sucre de canne", quantite: "1 c. à café" },
      { nom: "Eau", quantite: "30 cl" },
    ],
    etapes: [
      "Faire tremper le tapioca 5 minutes dans l'eau froide.",
      "Porter l'eau à ébullition et ajouter le tapioca égoutté.",
      "Laisser cuire à feu doux jusqu'à ce que les perles soient translucides.",
      "Ajouter le sucre de canne et mélanger.",
      "Couper la mangue en dés, verser le tapioca tiède et servir.",
    ],
    bienfaits: [
      { titre: "Douceur naturelle", description: "La mangue apporte une saveur sucrée sans sucre ajouté." },
      { titre: "Sans lactose ni gluten", description: "Un petit-déjeuner qui convient aux régimes restrictifs." },
    ],
    lien: "Un petit-déjeuner doux et léger, adapté à tes exclusions.",
    cal: 280,
    macros: { glucides_g: 60, proteines_g: 2, lipides_g: 1 },
  },
  {
    type: "dejeuner",
    nom: "Riz blanc aux tomates et oignons",
    temps: "35 min",
    condiments: [
      { nom: "Riz", quantite: "120 g" },
      { nom: "Tomate fraîche", quantite: "2" },
      { nom: "Oignon", quantite: "1" },
      { nom: "Huile végétale", quantite: "1 c. à soupe" },
      { nom: "Sel", quantite: "1 pincée" },
    ],
    etapes: [
      "Faire revenir l'oignon émincé dans l'huile.",
      "Ajouter la tomate concassée et laisser mijoter 5 minutes.",
      "Incorporer le riz lavé et bien enrober de sauce.",
      "Couvrir d'eau et laisser cuire à feu doux 25 minutes.",
      "Rectifier l'assaisonnement et servir chaud.",
    ],
    bienfaits: [
      { titre: "Repas complet", description: "Un plat simple et équilibré qui respecte tes exclusions." },
      { titre: "Portion maîtrisée", description: "Une quantité de riz ajustée pour rester dans ton objectif calorique." },
    ],
    lien: "Un déjeuner simple et connu, cuisiné sans les aliments que tu évites.",
    cal: 560,
    macros: { glucides_g: 96, proteines_g: 10, lipides_g: 12 },
  },
  {
    type: "dejeuner",
    nom: "Haricots niébé à la sauce tomate",
    temps: "35 min",
    condiments: [
      { nom: "Haricots niébé", quantite: "150 g" },
      { nom: "Tomate fraîche", quantite: "2" },
      { nom: "Oignon", quantite: "1" },
      { nom: "Huile végétale", quantite: "1 c. à soupe" },
    ],
    etapes: [
      "Faire cuire les haricots niébé jusqu'à tendreté.",
      "Faire revenir l'oignon dans l'huile.",
      "Ajouter la tomate concassée et laisser mijoter 10 minutes.",
      "Incorporer les haricots égouttés à la sauce.",
      "Laisser mijoter 5 minutes en remuant et servir.",
    ],
    bienfaits: [
      { titre: "Protéines végétales", description: "Les haricots niébé rassasient sans excès de gras." },
      { titre: "Fibres digestives", description: "Un déjeuner riche en fibres qui favorise le transit." },
    ],
    lien: "Un déjeuner végétal protéiné, cuisiné sans les aliments exclus.",
    cal: 540,
    macros: { glucides_g: 78, proteines_g: 22, lipides_g: 10 },
  },
  {
    type: "dejeuner",
    nom: "Igname bouillie, sauce tomate à l'oignon",
    temps: "35 min",
    condiments: [
      { nom: "Igname", quantite: "250 g" },
      { nom: "Tomate fraîche", quantite: "2" },
      { nom: "Oignon", quantite: "1" },
      { nom: "Huile végétale", quantite: "1 c. à soupe" },
    ],
    etapes: [
      "Éplucher et couper l'igname en morceaux.",
      "Faire bouillir l'igname jusqu'à tendreté.",
      "Préparer une sauce avec tomate et oignon revenus dans l'huile.",
      "Laisser réduire la sauce 10 minutes.",
      "Servir l'igname chaude nappée de sauce.",
    ],
    bienfaits: [
      { titre: "Glucides rassasiants", description: "L'igname apporte une énergie qui cale durablement." },
      { titre: "Sans allergène courant", description: "Une base simple, facile à adapter." },
    ],
    lien: "Un grand classique préparé simplement, sans les aliments exclus.",
    cal: 520,
    macros: { glucides_g: 92, proteines_g: 6, lipides_g: 10 },
  },
  {
    type: "diner",
    nom: "Ragoût de légumes du marché",
    temps: "30 min",
    condiments: [
      { nom: "Carotte", quantite: "1" },
      { nom: "Chou", quantite: "120 g" },
      { nom: "Tomate fraîche", quantite: "2" },
      { nom: "Oignon", quantite: "1" },
      { nom: "Huile végétale", quantite: "1 c. à soupe" },
    ],
    etapes: [
      "Faire revenir l'oignon émincé dans l'huile.",
      "Ajouter la tomate concassée et laisser mijoter 5 minutes.",
      "Incorporer la carotte et le chou coupés en morceaux.",
      "Ajouter un peu d'eau et laisser mijoter à couvert 15 minutes.",
      "Rectifier l'assaisonnement et servir chaud.",
    ],
    bienfaits: [
      { titre: "Léger le soir", description: "Un plat végétal peu calorique qui n'alourdit pas la digestion." },
      { titre: "Fibres et vitamines", description: "Les légumes du marché apportent des fibres qui rassasient." },
    ],
    lien: "Un dîner léger et végétal, préparé uniquement avec des ingrédients que tu peux manger.",
    cal: 280,
    macros: { glucides_g: 30, proteines_g: 6, lipides_g: 12 },
  },
  {
    type: "diner",
    nom: "Velouté de patate douce au gingembre",
    temps: "25 min",
    condiments: [
      { nom: "Patate douce", quantite: "300 g" },
      { nom: "Oignon", quantite: "1/2" },
      { nom: "Gingembre", quantite: "1 c. à café" },
      { nom: "Eau", quantite: "50 cl" },
    ],
    etapes: [
      "Éplucher et couper la patate douce en dés.",
      "Faire cuire dans l'eau avec l'oignon jusqu'à tendreté.",
      "Mixer jusqu'à obtenir un velouté lisse.",
      "Ajouter le gingembre râpé et réchauffer 2 minutes.",
      "Rectifier l'assaisonnement et servir chaud.",
    ],
    bienfaits: [
      { titre: "Douceur sans sucre ajouté", description: "La patate douce sucre naturellement le velouté." },
      { titre: "Léger le soir", description: "Une texture liquide facile à digérer avant de dormir." },
    ],
    lien: "Un velouté réconfortant et léger, sans les ingrédients que tu exclus.",
    cal: 290,
    macros: { glucides_g: 46, proteines_g: 5, lipides_g: 5 },
  },
  {
    type: "diner",
    nom: "Soupe de lentilles aux épices douces",
    temps: "30 min",
    condiments: [
      { nom: "Lentilles", quantite: "120 g" },
      { nom: "Oignon", quantite: "1" },
      { nom: "Cumin", quantite: "1 c. à café" },
      { nom: "Bouillon de légumes", quantite: "50 cl" },
    ],
    etapes: [
      "Faire revenir l'oignon avec le cumin.",
      "Ajouter les lentilles rincées.",
      "Verser le bouillon de légumes chaud.",
      "Laisser mijoter 20 minutes jusqu'à tendreté.",
      "Mixer partiellement pour une texture onctueuse et servir.",
    ],
    bienfaits: [
      { titre: "Protéines végétales", description: "Les lentilles rassasient sans excès de matières grasses." },
      { titre: "Digeste le soir", description: "Une soupe légère et réconfortante pour finir la journée." },
    ],
    lien: "Une soupe légère et protéinée, sans les ingrédients que tu exclus.",
    cal: 300,
    macros: { glucides_g: 42, proteines_g: 17, lipides_g: 5 },
  },
];

function normalizeKw(s: string): string {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

/** Synonym families so that e.g. "poisson" also excludes tilapia, capitaine… */
const KW_ALIASES: Record<string, string[]> = {
  poisson: ["tilapia", "capitaine", "thon", "sardine", "maquereau", "carpe"],
  crustaces: ["crevette", "crabe", "homard"],
  viande: ["boeuf", "veau", "mouton", "agneau"],
};

/** True when any exclusion keyword appears in the given text (accent-insensitive, with aliases). */
function isExcluded(text: string, exclusions: string[]): boolean {
  if (exclusions.length === 0) return false;
  const t = normalizeKw(text);
  return exclusions.some((e) => {
    if (!e) return false;
    const kw = normalizeKw(e);
    const terms = [kw, ...(KW_ALIASES[kw] ?? [])];
    return terms.some((term) => t.includes(term));
  });
}

/** Deep-copy the fallback week, removing meals/jus that contain excluded foods.
 *  Missing meal slots are filled from a pool of simple safe dishes. */
export function fallbackWeek(exclusions: string[] = []): DayPlan[] {
  const kws = exclusions.map((e) => e.trim()).filter(Boolean);
  const week = JSON.parse(JSON.stringify(FALLBACK_DAYS)) as DayPlan[];

  const pool = SAFE_MEALS.filter((m) =>
    !isExcluded(m.nom + " " + m.condiments.map((c) => c.nom).join(" "), kws),
  );
  const poolByType: Record<Meal["type"], SafeMealSpec[]> = { petit_dejeuner: [], dejeuner: [], diner: [] };
  for (const m of pool) poolByType[m.type].push(m);
  const cursor: Record<Meal["type"], number> = { petit_dejeuner: 0, dejeuner: 0, diner: 0 };

  return week.map((day) => {
    const kept = day.meals.filter((m) => !isExcluded(m.nom + " " + m.condiments.map((c) => c.nom).join(" "), kws));
    const keptByType = new Map(kept.map((m) => [m.type, m]));

    const meals: Meal[] = TYPE_KEYS.map((type) => {
      const existing = keptByType.get(type);
      if (existing) return existing;
      const list = poolByType[type];
      if (list.length === 0) return null;
      const spec = list[cursor[type] % list.length];
      cursor[type]++;
      return meal(
        day.jour,
        type,
        spec.nom,
        spec.temps,
        spec.condiments,
        spec.etapes,
        spec.bienfaits,
        spec.lien,
        spec.cal,
        spec.macros,
      );
    }).filter((m): m is Meal => m !== null);

    let jus = day.jus;
    if (isExcluded(jus.nom, kws)) {
      jus = isExcluded("citron", kws) ? { nom: "Eau fraîche" } : { nom: "Eau citronnée fraîche" };
    }
    return { ...day, jus, meals };
  });
}
