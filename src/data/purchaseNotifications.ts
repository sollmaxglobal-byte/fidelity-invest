export type Buyer = {
  city: string;
  country: string;
  flag: string;
};

export type Purchase = {
  item: string;
  price: number;
};

export const buyers: Buyer[] = [
  { city: "Berlin", country: "Germany", flag: "🇩🇪" },
  { city: "Hamburg", country: "Germany", flag: "🇩🇪" },
  { city: "Munich", country: "Germany", flag: "🇩🇪" },
  { city: "Cologne", country: "Germany", flag: "🇩🇪" },
  { city: "Amsterdam", country: "Netherlands", flag: "🇳🇱" },
  { city: "Rotterdam", country: "Netherlands", flag: "🇳🇱" },
  { city: "Paris", country: "France", flag: "🇫🇷" },
  { city: "Marseille", country: "France", flag: "🇫🇷" },
  { city: "Lyon", country: "France", flag: "🇫🇷" },
  { city: "Milan", country: "Italy", flag: "🇮🇹" },
  { city: "Genoa", country: "Italy", flag: "🇮🇹" },
  { city: "Naples", country: "Italy", flag: "🇮🇹" },
  { city: "Barcelona", country: "Spain", flag: "🇪🇸" },
  { city: "Valencia", country: "Spain", flag: "🇪🇸" },
  { city: "Palma", country: "Spain", flag: "🇪🇸" },
  { city: "Lisbon", country: "Portugal", flag: "🇵🇹" },
  { city: "Porto", country: "Portugal", flag: "🇵🇹" },
  { city: "Stockholm", country: "Sweden", flag: "🇸🇪" },
  { city: "Gothenburg", country: "Sweden", flag: "🇸🇪" },
  { city: "Oslo", country: "Norway", flag: "🇳🇴" },
  { city: "Bergen", country: "Norway", flag: "🇳🇴" },
  { city: "Copenhagen", country: "Denmark", flag: "🇩🇰" },
  { city: "Helsinki", country: "Finland", flag: "🇫🇮" },
  { city: "Dublin", country: "Ireland", flag: "🇮🇪" },
  { city: "Cork", country: "Ireland", flag: "🇮🇪" },
  { city: "Antwerp", country: "Belgium", flag: "🇧🇪" },
  { city: "Ghent", country: "Belgium", flag: "🇧🇪" },
  { city: "Vienna", country: "Austria", flag: "🇦🇹" },
  { city: "Salzburg", country: "Austria", flag: "🇦🇹" },
  { city: "Warsaw", country: "Poland", flag: "🇵🇱" },
  { city: "Gdańsk", country: "Poland", flag: "🇵🇱" },
  { city: "Athens", country: "Greece", flag: "🇬🇷" },
  { city: "Piraeus", country: "Greece", flag: "🇬🇷" },
  { city: "Split", country: "Croatia", flag: "🇭🇷" },
  { city: "Valletta", country: "Malta", flag: "🇲🇹" },
  { city: "Tallinn", country: "Estonia", flag: "🇪🇪" },
  { city: "Riga", country: "Latvia", flag: "🇱🇻" },
  { city: "Klaipėda", country: "Lithuania", flag: "🇱🇹" },
  { city: "Zürich", country: "Switzerland", flag: "🇨🇭" },
  { city: "Reykjavík", country: "Iceland", flag: "🇮🇸" },
  { city: "Southampton", country: "United Kingdom", flag: "🇬🇧" },
  { city: "Plymouth", country: "United Kingdom", flag: "🇬🇧" },
  { city: "Falmouth", country: "United Kingdom", flag: "🇬🇧" },
  { city: "Miami", country: "United States", flag: "🇺🇸" },
  { city: "Tampa", country: "United States", flag: "🇺🇸" },
  { city: "Fort Lauderdale", country: "United States", flag: "🇺🇸" },
  { city: "Houston", country: "United States", flag: "🇺🇸" },
  { city: "Seattle", country: "United States", flag: "🇺🇸" },
  { city: "Boston", country: "United States", flag: "🇺🇸" },
  { city: "Chicago", country: "United States", flag: "🇺🇸" },
  { city: "Toronto", country: "Canada", flag: "🇨🇦" },
  { city: "Vancouver", country: "Canada", flag: "🇨🇦" },
  { city: "Halifax", country: "Canada", flag: "🇨🇦" },
  { city: "Sydney", country: "Australia", flag: "🇦🇺" },
  { city: "Perth", country: "Australia", flag: "🇦🇺" },
  { city: "Auckland", country: "New Zealand", flag: "🇳🇿" },
  { city: "Cape Town", country: "South Africa", flag: "🇿🇦" },
  { city: "Dubai", country: "United Arab Emirates", flag: "🇦🇪" },
  { city: "Singapore", country: "Singapore", flag: "🇸🇬" },
];

export const firstNames = [
  "Lukas", "Maximilian", "Felix", "Jonas", "Leon", "Paul", "Elias", "Noah", "Ben", "Finn",
  "Moritz", "Tim", "Jan", "Sebastian", "Tobias", "Matthias", "Andreas", "Stefan", "Martin", "Thomas",
  "Daniel", "Michael", "Patrick", "Christian", "Marco", "Luca", "Daan", "Bram", "Sven", "Jeroen",
  "Pieter", "Willem", "Lars", "Mika", "Anton", "Erik", "Olof", "Magnus", "Nils", "Henrik",
  "Pierre", "Julien", "Antoine", "Nicolas", "Guillaume", "Louis", "Hugo", "Mathieu", "Thierry", "Laurent",
  "Giovanni", "Marco", "Alessandro", "Matteo", "Lorenzo", "Stefano", "Andrea", "Davide", "Pietro", "Riccardo",
  "Carlos", "Javier", "Miguel", "Alejandro", "Pablo", "Sergio", "Diego", "Álvaro", "Iván", "Rubén",
  "João", "Pedro", "Tiago", "Rui", "André", "Bruno", "Miguel", "Diogo", "Sean", "Conor",
  "Liam", "Patrick", "Kieran", "Declan", "Eoin", "Callum", "Oliver", "James", "Harry", "Jack",
  "Tom", "Charlie", "George", "Ryan", "Adam", "Nathan", "Craig", "Stuart", "Ian", "Graham",
  "Mark", "Chris", "Steve", "Kevin", "Brian", "Jason", "Eric", "Mike", "Dave", "Scott",
  "Jake", "Tyler", "Cody", "Brandon", "Justin", "Ryan", "Ethan", "Cameron", "Logan", "Connor",
];

export const lastNames = [
  "Müller", "Schmidt", "Schneider", "Fischer", "Weber", "Meyer", "Wagner", "Becker", "Hoffmann", "Schulz",
  "Koch", "Bauer", "Richter", "Klein", "Wolf", "Schröder", "Neumann", "Zimmermann", "Braun", "Krüger",
  "de Vries", "Jansen", "van den Berg", "Bakker", "Visser", "Smit", "Meijer", "Mulder", "Bos", "Vos",
  "Martin", "Bernard", "Dubois", "Thomas", "Robert", "Petit", "Durand", "Leroy", "Moreau", "Simon",
  "Rossi", "Russo", "Ferrari", "Esposito", "Bianchi", "Romano", "Colombo", "Ricci", "Marino", "Greco",
  "García", "Rodríguez", "Martínez", "Hernández", "López", "González", "Pérez", "Sánchez", "Ramírez", "Torres",
  "Silva", "Santos", "Ferreira", "Pereira", "Oliveira", "Costa", "Rodrigues", "Martins", "Sousa", "Fernandes",
  "Andersson", "Johansson", "Karlsson", "Nilsson", "Eriksson", "Larsson", "Olsson", "Persson", "Svensson", "Gustafsson",
  "Hansen", "Johansen", "Olsen", "Larsen", "Andersen", "Pedersen", "Nielsen", "Jensen", "Christensen", "Nilsen",
  "Murphy", "Kelly", "O'Brien", "Walsh", "Ryan", "Byrne", "O'Connor", "McCarthy", "Doyle", "Kennedy",
  "Smith", "Jones", "Taylor", "Brown", "Wilson", "Evans", "Thomas", "Roberts", "Walker", "Wright",
  "Hughes", "Edwards", "Green", "Hall", "Wood", "Harris", "Clarke", "Baker", "Mitchell", "Cooper",
  "Johnson", "Miller", "Davis", "Anderson", "Thompson", "White", "Harris", "Clark", "Lewis", "Young",
  "Bennett", "Carter", "Parker", "Collins", "Stewart", "Morris", "Reed", "Cook", "Morgan", "Bell",
];

/** Thousands of plausible buyer names, built from first + last name pools. */
export const randomBuyerName = () =>
  `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${
    lastNames[Math.floor(Math.random() * lastNames.length)]
  }`;

export const purchases: Purchase[] = [
  { item: "Mercury 75–115 HP Water Pump Kit", price: 50.7 },
  { item: "Yamaha 40–60 HP Impeller Kit", price: 25.74 },
  { item: "Johnson / Evinrude Thermostat 60°C", price: 23.04 },
  { item: "Suzuki DF90 Gearcase Seal Kit", price: 57.72 },
  { item: "Mercury Ignition Coil 339-8M0077473", price: 66.0 },
  { item: "Yamaha 2-Stroke Oil Pump Assembly", price: 136.69 },
  { item: "Honda BF50 Fuel Pump", price: 89.94 },
  { item: "Volvo Penta SX Trim Sender", price: 77.25 },
  { item: "MerCruiser Alpha One Gimbal Bearing", price: 43.44 },
  { item: "Yamaha 150 HP Starter Motor", price: 113.4 },
  { item: "Evinrude E-TEC Injector Seal Kit", price: 32.76 },
  { item: "Mercury 3.0L 225–300 HP Oil Pump", price: 237.0 },
  { item: "Suzuki DF140 Anode Kit", price: 20.94 },
  { item: "Yamaha V6 Lower Unit Seal Kit", price: 53.1 },
  { item: "Quicksilver Gear Lube 32 oz", price: 12.84 },
  { item: "Tohatsu 9.9 Carburetor Assembly", price: 105.78 },
  { item: "Honda BF20 Water Pump Kit", price: 37.92 },
  { item: "Mercury 4-Stroke Thermostat Kit", price: 28.68 },
  { item: "Yamaha 703 Side Mount Control Box", price: 128.4 },
  { item: "MerCruiser Sea Water Pump Kit", price: 95.34 },
  { item: "Johnson 90 HP Power Pack", price: 80.1 },
  { item: "Suzuki DT65 Impeller", price: 17.94 },
  { item: "Yamaha 90 HP Rectifier Regulator", price: 57.84 },
  { item: "Evinrude 3-Gallon Fuel Tank", price: 46.8 },
];
