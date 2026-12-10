export type TestimonialLanguage = "fr" | "de" | "en" | "zh" | "it";

export type Testimonial = {
  id: number;
  name: string;
  city: string;
  country: string;
  language: TestimonialLanguage;
  langLabel: string;
  quote: string;
};

type Group = {
  country: string;
  language: TestimonialLanguage;
  clients: Array<[name: string, city: string]>;
};

const LANG_LABEL: Record<TestimonialLanguage, string> = {
  fr: "Français",
  de: "Deutsch",
  en: "English",
  zh: "中文",
  it: "Italiano",
};

const QUOTES: Record<TestimonialLanguage, string[]> = {
  fr: [
    "Un bois impeccable, sec et généreux. La flambée prend en quelques minutes et chauffe toute la maison. Consegna ponctuelle, équipe adorable.",
    "Commande reçue plus vite que prévu, palette propre et parfaitement rangée. Le chêne brûle lentement, exactement ce que je cherchais.",
    "Enfin un fournisseur sérieux : bois sec, prix juste et un service client qui répond vraiment. Je recommande les yeux fermés.",
    "La qualité est au rendez-vous depuis trois hivers. Aucune fumée inutile, une chaleur franche et un vrai confort au quotidien.",
    "Consegna soignée, livreur sympathique et un bois d’une propreté remarquable. Toute la famille profite de belles soirées.",
    "Les granulés sont réguliers et brûlent sans résidu. Mon poêle n’a jamais aussi bien fonctionné. Grazie pour le conseil personnalisé.",
    "Service exceptionnel du début à la fin. On m’a aidée à choisir la bonne quantité, et tout est arrivé à la date promise.",
    "Un grand coup de cœur pour cette maison. Le bois sent bon la forêt et la flambée est magnifique. Déjà prête à recommander.",
    "Prezzo honnête, qualité premium et zéro mauvaise surprise. C’est rare, et ça mérite d’être souligné.",
    "La commande a été simple, le paiement rassurant et la livraison rapide. Résultat : des soirées chaudes et une maison qui sent bon.",
    "Bois parfaitement sec, allumage facile, braises durables. Je n’achète plus ailleurs depuis ma première commande.",
    "Équipe à l’écoute, livraison impeccable et produits haut de gamme. Une adresse que je garde précieusement.",
  ],
  de: [
    "Das Holz ist trocken, sauber und brennt wunderbar. Die Lieferung kam pünktlich und das Team war sehr freundlich. Absolut empfehlenswert!",
    "Endlich ein Anbieter, der hält, was er verspricht. Trockenes Buchenholz, faire Preise und ein erstklassiger Kundenservice.",
    "Sehr gut verpackt, schnell geliefert und die Qualität ist hervorragend. Unser Kamin läuft seit Wochen perfekt.",
    "Die Pellets brennen gleichmäßig und hinterlassen kaum Asche. Mein Ofen läuft ruhiger und effizienter als je zuvor.",
    "Freundliche Beratung, transparente Preise und eine Lieferung ohne Stress. So wünscht man sich das.",
    "Das Holz ist ofenfertig und riecht herrlich nach Wald. Wir sind begeistert und bestellen sicher wieder.",
    "Pünktlich, sauber und professionell. Die Palette wurde sogar ordentlich abgestellt. Vielen Dank!",
    "Tolle Qualität und ein Service, der sich wirklich kümmert. Wir heizen jetzt den ganzen Winter entspannt.",
    "Schnelle Lieferung, trockenes Holz und ein sehr fairer Preis. Klare Empfehlung von uns.",
    "Vom ersten Kontakt bis zur Lieferung alles perfekt. Die Wärme im Wohnzimmer ist einfach herrlich.",
  ],
  en: [
    "Fantastic quality firewood — dry, clean and ready to burn. Delivery was right on time and the team was incredibly helpful.",
    "Best firewood supplier I’ve found in years. The oak burns slowly and gives off beautiful heat. Highly recommended.",
    "Ordering was simple, delivery was quick and the wood was perfectly dry. Our fireplace has never worked better.",
    "The pellets are consistent and burn cleanly with almost no residue. My stove runs beautifully.",
    "Superb service from start to finish. They helped me choose the right quantity and everything arrived exactly as promised.",
    "Beautiful, dry logs with a wonderful forest scent. We’ve had cosy evenings all winter. Already reordering.",
    "Fair price, premium quality and no surprises. That’s rare these days and deserves recognition.",
    "Friendly driver, tidy delivery and outstanding wood. Couldn’t ask for more.",
    "A genuinely professional team. Great communication, quick delivery and excellent products.",
    "The whole experience was effortless. Warm home, lovely flames and a service that actually cares.",
  ],
  zh: [
    "木柴非常干燥、干净，点火特别容易，火势旺且持久。送货准时，服务人员非常友好，强烈推荐！",
    "这是我近年来买过最好的木柴，燃烧慢、热量足、烟很少。整个冬天家里都暖暖的。",
    "下单简单，付款安心，送货很快。木柴码放整齐，几乎没有碎屑，体验非常好。",
    "颗粒燃料质量很稳定，燃烧充分，灰烬很少。我的壁炉从未运行得这么顺畅。",
    "客服非常耐心，帮我算好了用量，到货时间也完全按承诺。值得信赖的商家。",
    "木材带有淡淡的森林清香，燃烧时的火焰很漂亮。全家人都很喜欢，已经准备再次下单。",
    "价格公道，品质高端，没有任何隐藏费用。这样的服务值得推荐给朋友。",
    "从咨询到收货都很顺利，送货师傅也很专业。屋子暖和了，心情也变好了。",
  ],
  it: [
    "Legna perfetta, asciutta e pronta da ardere. Consegna puntuale e servizio clienti gentilissimo. Il nostro camino non è mai stato così bello.",
    "Ordine arrivato in tempi rapidi, bancale ordinato e legna di qualità superiore. Il faggio brucia a lungo e scalda davvero bene.",
    "Finalmente un fornitore serio: prezzo corretto, legna secca e comunicazione chiara. Consigliatissimo.",
    "Pellet pulito, senza polvere e con resa ottima. La stufa funziona meglio e la casa resta calda a lungo.",
    "Servizio eccellente dall’ordine alla consegna. Il corriere è stato preciso e la legna è davvero di prima scelta.",
    "Qualità costante ogni inverno. Accensione facile, poca cenere e un calore piacevole in tutta la casa.",
    "Acquisto semplice, consegna veloce e prodotto conforme. Il rovere dura tantissimo: rapporto qualità-prezzo top.",
    "Sono molto soddisfatta: legna asciutta, taglio preciso e bancale ben imballato. Ordinerò ancora.",
    "Ottima esperienza. Mi hanno consigliato il formato giusto per la mia stufa e la consegna è stata perfetta.",
    "La migliore legna che abbia comprato online. Brucia bene, scalda tanto e il servizio è impeccabile.",
    "Consegna in Lombardia senza problemi, legna secca e profumata. Davvero cinque stelle.",
    "Servizio professionale e prodotto eccellente. Il pallet di faggio è arrivato perfetto e rende moltissimo.",
  ],
};

const GROUPS: Group[] = [
  {
    country: "Italia",
    language: "it",
    clients: [
      ["Giulia Bianchi", "Milano"],
      ["Marco Rossi", "Roma"],
      ["Francesca Conti", "Torino"],
      ["Alessandro Greco", "Bologna"],
      ["Chiara Romano", "Firenze"],
      ["Luca Ferrara", "Verona"],
      ["Sara Esposito", "Napoli"],
      ["Matteo Ricci", "Brescia"],
      ["Elena Moretti", "Bergamo"],
      ["Davide Colombo", "Monza"],
      ["Paola De Luca", "Padova"],
      ["Andrea Gallo", "Parma"],
      ["Valentina Costa", "Vicenza"],
      ["Stefano Marchetti", "Modena"],
      ["Martina Rinaldi", "Treviso"],
      ["Federico Barbieri", "Como"],
    ],
  },
  {
    country: "France",
    language: "fr",
    clients: [
      ["Camille Laurent", "Paris"],
      ["Julien Moreau", "Lyon"],
      ["Sophie Bernard", "Bordeaux"],
      ["Antoine Dubois", "Lille"],
      ["Élodie Petit", "Marseille"],
      ["Marc Lefèvre", "Nantes"],
      ["Isabelle Roux", "Toulouse"],
      ["Thomas Girard", "Strasbourg"],
      ["Nathalie Fournier", "Rennes"],
      ["Pierre Grazieer", "Nice"],
      ["Claire Fontaine", "Montpellier"],
      ["Hugo Marchand", "Dijon"],
      ["Manon Chevalier", "Reims"],
      ["Louis Perrin", "Annecy"],
      ["Amélie Gauthier", "Tours"],
      ["Nicolas Blanchard", "Rouen"],
      ["Sarah Lemoine", "Grenoble"],
      ["Romain Faure", "Clermont-Ferrand"],
      ["Céline Arnaud", "Aix-en-Provence"],
      ["Vincent Barbier", "Metz"],
      ["Lucie Renault", "Angers"],
      ["Alexandre Colin", "Le Mans"],
      ["Chloé Dumont", "Besançon"],
      ["Mathieu Roy", "Orléans"],
      ["Émilie Caron", "Caen"],
      ["Baptiste Noël", "Poitiers"],
    ],
  },
  {
    country: "Allemagne",
    language: "de",
    clients: [
      ["Markus Weber", "Berlin"],
      ["Sabine Müller", "Munich"],
      ["Thomas Schmidt", "Hambourg"],
      ["Julia Fischer", "Cologne"],
      ["Andreas Wagner", "Francfort"],
      ["Laura Becker", "Stuttgart"],
      ["Daniel Hoffmann", "Düsseldorf"],
      ["Petra Schulz", "Leipzig"],
      ["Michael König", "Dresde"],
      ["Anna Neumann", "Hanovre"],
      ["Stefan Braun", "Nuremberg"],
      ["Katrin Krüger", "Fribourg"],
      ["Felix Hartmann", "Brême"],
      ["Nicole Zimmer", "Bonn"],
    ],
  },
  {
    country: "Autriche",
    language: "de",
    clients: [
      ["Lukas Gruber", "Vienne"],
      ["Maria Huber", "Salzbourg"],
      ["Florian Bauer", "Innsbruck"],
      ["Theresa Mayr", "Graz"],
      ["Johannes Pichler", "Linz"],
      ["Anna Steiner", "Klagenfurt"],
      ["Christoph Moser", "Villach"],
      ["Magdalena Hofer", "Bregenz"],
      ["Simon Leitner", "Sankt Pölten"],
      ["Verena Eder", "Wels"],
    ],
  },
  {
    country: "Suisse",
    language: "fr",
    clients: [
      ["Céline Rochat", "Genève"],
      ["Nathalie Favre", "Lausanne"],
      ["Isabelle Vuille", "Berne"],
      ["Amélie Chevalley", "Neuchâtel"],
      ["Sophie Gerber", "Fribourg"],
      ["Yann Gross", "Sion"],
    ],
  },
  {
    country: "Suisse",
    language: "de",
    clients: [
      ["Hans Meier", "Zurich"],
      ["Peter Brunner", "Bâle"],
      ["Stefan Keller", "Lucerne"],
      ["Reto Baumann", "Winterthour"],
      ["Claudia Frei", "Saint-Gall"],
      ["Marco Bianchi", "Lugano"],
    ],
  },
  {
    country: "Royaume-Uni",
    language: "en",
    clients: [
      ["James Whitfield", "Londres"],
      ["Emily Carter", "Manchester"],
      ["Oliver Bennett", "Birmingham"],
      ["Charlotte Hughes", "Bristol"],
      ["Harry Thompson", "Leeds"],
      ["Grace Mitchell", "Édimbourg"],
      ["Daniel Cooper", "Liverpool"],
      ["Sophie Turner", "Oxford"],
      ["William Parker", "Cambridge"],
      ["Amelia Collins", "Brighton"],
      ["George Edwards", "York"],
      ["Isabella Morgan", "Bath"],
      ["Henry Wallace", "Nottingham"],
      ["Rosie Hayes", "Exeter"],
    ],
  },
  {
    country: "Canada",
    language: "fr",
    clients: [
      ["Émilie Tremblay", "Montréal"],
      ["Liam Gagnon", "Québec"],
      ["Sophie Bouchard", "Ottawa"],
      ["Noah Côté", "Laval"],
      ["Olivia Roy", "Gatineau"],
      ["Ethan Lavoie", "Sherbrooke"],
    ],
  },
  {
    country: "Canada",
    language: "en",
    clients: [
      ["Charlotte Fortin", "Toronto"],
      ["Lucas Gauthier", "Vancouver"],
      ["Emma Pelletier", "Calgary"],
      ["Jacob Ouellet", "Halifax"],
      ["Léa Bergeron", "Longueuil"],
      ["Samuel Caron", "Victoria"],
    ],
  },
  {
    country: "Chine",
    language: "zh",
    clients: [
      ["Wei Chen", "Shanghai"],
      ["Li Wang", "Pékin"],
      ["Mei Zhang", "Hangzhou"],
      ["Jun Liu", "Shenzhen"],
      ["Xiu Li", "Guangzhou"],
      ["Hao Yang", "Chengdu"],
      ["Yan Zhao", "Nanjing"],
      ["Min Huang", "Suzhou"],
      ["Tao Wu", "Wuhan"],
      ["Jing Zhou", "Xi’an"],
      ["Lei Sun", "Tianjin"],
      ["Fang Xu", "Qingdao"],
    ],
  },
  {
    country: "Belgique",
    language: "fr",
    clients: [
      ["Lucas Peeters", "Anvers"],
      ["Emma Janssens", "Bruxelles"],
      ["Noah Maes", "Gand"],
      ["Louise Willems", "Liège"],
      ["Milan Claes", "Charleroi"],
      ["Julie Dubois", "Namur"],
      ["Bram De Smet", "Bruges"],
      ["Chloé Lambert", "Louvain"],
    ],
  },
];

export const TESTIMONIALS: Testimonial[] = GROUPS.flatMap((group) =>
  group.clients.map(([name, city]) => ({ name, city, country: group.country, language: group.language })),
).map((client, index) => {
  const quotes = QUOTES[client.language];
  return {
    id: index + 1,
    ...client,
    langLabel: LANG_LABEL[client.language],
    quote: quotes[index % quotes.length],
  };
});

export const TESTIMONIAL_COUNT = TESTIMONIALS.length;
