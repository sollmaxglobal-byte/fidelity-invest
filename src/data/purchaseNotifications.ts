export type EuBuyer = {
  city: string;
  country: string;
  flag: string;
};

export type EuPurchase = {
  item: string;
  price: number;
};

export const euBuyers: EuBuyer[] = [
  { city: "Berlin", country: "Germany", flag: "🇩🇪" },
  { city: "Hamburg", country: "Germany", flag: "🇩🇪" },
  { city: "Munich", country: "Germany", flag: "🇩🇪" },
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
];

export const euPurchases: EuPurchase[] = [
  { item: "Mercury 75–115 HP Water Pump Kit", price: 84.5 },
  { item: "Yamaha 40–60 HP Impeller Kit", price: 42.9 },
  { item: "Johnson / Evinrude Thermostat 60°C", price: 38.4 },
  { item: "Suzuki DF90 Gearcase Seal Kit", price: 96.2 },
  { item: "Mercury Ignition Coil 339-8M0077473", price: 110.0 },
  { item: "Yamaha 2-Stroke Oil Pump Assembly", price: 227.81 },
  { item: "Honda BF50 Fuel Pump", price: 149.9 },
  { item: "Volvo Penta SX Trim Sender", price: 128.75 },
  { item: "MerCruiser Alpha One Gimbal Bearing", price: 72.4 },
  { item: "Yamaha 150 HP Starter Motor", price: 189.0 },
  { item: "Evinrude E-TEC Injector Seal Kit", price: 54.6 },
  { item: "Mercury 3.0L 225–300 HP Oil Pump", price: 395.0 },
  { item: "Suzuki DF140 Anode Kit", price: 34.9 },
  { item: "Yamaha V6 Lower Unit Seal Kit", price: 88.5 },
  { item: "Quicksilver Gear Lube 32 oz", price: 21.4 },
  { item: "Tohatsu 9.9 Carburetor Assembly", price: 176.3 },
  { item: "Honda BF20 Water Pump Kit", price: 63.2 },
  { item: "Mercury 4-Stroke Thermostat Kit", price: 47.8 },
  { item: "Yamaha 703 Side Mount Control Box", price: 214.0 },
  { item: "MerCruiser Sea Water Pump Kit", price: 158.9 },
  { item: "Johnson 90 HP Power Pack", price: 133.5 },
  { item: "Suzuki DT65 Impeller", price: 29.9 },
  { item: "Yamaha 90 HP Rectifier Regulator", price: 96.4 },
  { item: "Evinrude 3-Gallon Fuel Tank", price: 78.0 },
];
