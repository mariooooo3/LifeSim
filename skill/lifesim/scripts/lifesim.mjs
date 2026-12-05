#!/usr/bin/env node
// LifeSim skill engine — https://github.com/mariooooo3/LifeSim
// Deterministic city-life simulation: 10 utility-AI NPCs, one week, ~500 real cities.
// Usage: node scripts/lifesim.mjs help
// Safety: no network, no file system access, no environment variables, no child processes.
//         Reads only its CLI arguments and writes JSON to stdout.
// Requires Node.js >= 18. Generated from skill-src/lifesim-cli.ts — do not edit by hand.

// skill-src/lifesim-cli.ts
import { parseArgs } from "node:util";

// src/lib/simulation/worldSeed.ts
function hashStr(s) {
  let h = 5381;
  for (let i = 0; i < s.length; i++) {
    h = (h << 5) + h ^ s.charCodeAt(i);
    h = h >>> 0;
  }
  return h;
}
function channel(base, offset) {
  return (base * (offset | 1) >>> 0) / 4294967295;
}
function mixRun(cityBase, runSeed) {
  return (cityBase ^ runSeed * 1664525 + 1013904223 >>> 0) >>> 0;
}
function buildWorldSeed(regionId, lat, lng, runSeed = 0) {
  const cityBase = hashStr(`${regionId}:${lat.toFixed(2)}:${lng.toFixed(2)}`);
  const seed = mixRun(cityBase, runSeed);
  return {
    regionId,
    cityBase,
    runSeed,
    seed,
    lat,
    lng,
    economicPressure: channel(cityBase, 17),
    socialIntensity: channel(cityBase, 31),
    workCulture: channel(cityBase, 53),
    opportunityDensity: channel(cityBase, 79),
    stressLevel: channel(cityBase, 101),
    paceOfLife: channel(cityBase, 127)
  };
}

// src/lib/cities.ts
var CITIES = [
  { id: "c-stockholm", name: "Stockholm", country: "Sweden", lat: 59.3, lng: 18.1 },
  { id: "c-london", name: "London", country: "United Kingdom", lat: 51.5, lng: -0.1 },
  { id: "c-paris", name: "Paris", country: "France", lat: 48.9, lng: 2.3 },
  { id: "c-berlin", name: "Berlin", country: "Germany", lat: 52.5, lng: 13.4 },
  { id: "c-madrid", name: "Madrid", country: "Spain", lat: 40.4, lng: -3.7 },
  { id: "c-rome", name: "Rome", country: "Italy", lat: 41.9, lng: 12.5 },
  { id: "c-athens", name: "Athens", country: "Greece", lat: 37.9, lng: 23.7 },
  { id: "c-amsterdam", name: "Amsterdam", country: "Netherlands", lat: 52.4, lng: 4.9 },
  { id: "c-vienna", name: "Vienna", country: "Austria", lat: 48.2, lng: 16.4 },
  { id: "c-prague", name: "Prague", country: "Czech Republic", lat: 50.1, lng: 14.4 },
  { id: "c-warsaw", name: "Warsaw", country: "Poland", lat: 52.2, lng: 21 },
  { id: "c-lisbon", name: "Lisbon", country: "Portugal", lat: 38.7, lng: -9.1 },
  { id: "c-copenhagen", name: "Copenhagen", country: "Denmark", lat: 55.7, lng: 12.6 },
  { id: "c-helsinki", name: "Helsinki", country: "Finland", lat: 60.2, lng: 25 },
  { id: "c-oslo", name: "Oslo", country: "Norway", lat: 59.9, lng: 10.8 },
  { id: "c-dublin", name: "Dublin", country: "Ireland", lat: 53.3, lng: -6.3 },
  { id: "c-brussels", name: "Brussels", country: "Belgium", lat: 50.8, lng: 4.4 },
  { id: "c-zurich", name: "Zurich", country: "Switzerland", lat: 47.4, lng: 8.5 },
  { id: "c-budapest", name: "Budapest", country: "Hungary", lat: 47.5, lng: 19.1 },
  { id: "c-bucharest", name: "Bucharest", country: "Romania", lat: 44.4, lng: 26.1 },
  { id: "c-kyiv", name: "Kyiv", country: "Ukraine", lat: 50.5, lng: 30.5 },
  { id: "c-reykjavik", name: "Reykjavik", country: "Iceland", lat: 64.1, lng: -21.9 },
  { id: "c-tallinn", name: "Tallinn", country: "Estonia", lat: 59.4, lng: 24.7 },
  { id: "c-riga", name: "Riga", country: "Latvia", lat: 56.9, lng: 24.1 },
  { id: "c-vilnius", name: "Vilnius", country: "Lithuania", lat: 54.7, lng: 25.3 },
  { id: "c-belgrade", name: "Belgrade", country: "Serbia", lat: 44.8, lng: 20.5 },
  { id: "c-zagreb", name: "Zagreb", country: "Croatia", lat: 45.8, lng: 16 },
  { id: "c-tbilisi", name: "Tbilisi", country: "Georgia", lat: 41.7, lng: 44.8 },
  { id: "c-milan", name: "Milan", country: "Italy", lat: 45.5, lng: 9.2 },
  { id: "c-barcelona", name: "Barcelona", country: "Spain", lat: 41.4, lng: 2.2 },
  { id: "c-porto", name: "Porto", country: "Portugal", lat: 41.2, lng: -8.6 },
  { id: "c-munich", name: "Munich", country: "Germany", lat: 48.1, lng: 11.6 },
  { id: "c-hamburg", name: "Hamburg", country: "Germany", lat: 53.6, lng: 10 },
  { id: "c-valletta", name: "Valletta", country: "Malta", lat: 35.9, lng: 14.5 },
  { id: "c-nicosia", name: "Nicosia", country: "Cyprus", lat: 35.2, lng: 33.4 },
  { id: "c-baku", name: "Baku", country: "Azerbaijan", lat: 40.4, lng: 49.9 },
  { id: "c-yerevan", name: "Yerevan", country: "Armenia", lat: 40.2, lng: 44.5 },
  { id: "c-minsk", name: "Minsk", country: "Belarus", lat: 53.9, lng: 27.6 },
  { id: "c-chisinau", name: "Chișinău", country: "Moldova", lat: 47, lng: 28.9 },
  { id: "c-sofia", name: "Sofia", country: "Bulgaria", lat: 42.7, lng: 23.3 },
  { id: "c-dubai", name: "Dubai", country: "UAE", lat: 25.2, lng: 55.3 },
  { id: "c-istanbul", name: "Istanbul", country: "Turkey", lat: 41, lng: 28.9 },
  { id: "c-tehran", name: "Tehran", country: "Iran", lat: 35.7, lng: 51.4 },
  { id: "c-baghdad", name: "Baghdad", country: "Iraq", lat: 33.3, lng: 44.4 },
  { id: "c-riyadh", name: "Riyadh", country: "Saudi Arabia", lat: 24.7, lng: 46.7 },
  { id: "c-beirut", name: "Beirut", country: "Lebanon", lat: 33.9, lng: 35.5 },
  { id: "c-amman", name: "Amman", country: "Jordan", lat: 31.9, lng: 35.9 },
  { id: "c-telaviv", name: "Tel Aviv", country: "Israel", lat: 32.1, lng: 34.8 },
  { id: "c-muscat", name: "Muscat", country: "Oman", lat: 23.6, lng: 58.6 },
  { id: "c-doha", name: "Doha", country: "Qatar", lat: 25.3, lng: 51.5 },
  { id: "c-ankara", name: "Ankara", country: "Turkey", lat: 39.9, lng: 32.9 },
  { id: "c-abudhabi", name: "Abu Dhabi", country: "UAE", lat: 24.5, lng: 54.4 },
  { id: "c-jeddah", name: "Jeddah", country: "Saudi Arabia", lat: 21.5, lng: 39.2 },
  { id: "c-kabul", name: "Kabul", country: "Afghanistan", lat: 34.5, lng: 69.2 },
  { id: "c-damascus", name: "Damascus", country: "Syria", lat: 33.5, lng: 36.3 },
  { id: "c-mumbai", name: "Mumbai", country: "India", lat: 19.1, lng: 72.9 },
  { id: "c-delhi", name: "Delhi", country: "India", lat: 28.7, lng: 77.1 },
  { id: "c-bangalore", name: "Bangalore", country: "India", lat: 13, lng: 77.6 },
  { id: "c-kolkata", name: "Kolkata", country: "India", lat: 22.6, lng: 88.4 },
  { id: "c-chennai", name: "Chennai", country: "India", lat: 13.1, lng: 80.3 },
  { id: "c-karachi", name: "Karachi", country: "Pakistan", lat: 24.9, lng: 67 },
  { id: "c-lahore", name: "Lahore", country: "Pakistan", lat: 31.5, lng: 74.3 },
  { id: "c-dhaka", name: "Dhaka", country: "Bangladesh", lat: 23.8, lng: 90.4 },
  { id: "c-colombo", name: "Colombo", country: "Sri Lanka", lat: 6.9, lng: 79.9 },
  { id: "c-kathmandu", name: "Kathmandu", country: "Nepal", lat: 27.7, lng: 85.3 },
  { id: "c-pune", name: "Pune", country: "India", lat: 18.5, lng: 73.9 },
  { id: "c-hyderabad", name: "Hyderabad", country: "India", lat: 17.4, lng: 78.5 },
  { id: "c-islamabad", name: "Islamabad", country: "Pakistan", lat: 33.7, lng: 73.1 },
  { id: "c-ahmedabad", name: "Ahmedabad", country: "India", lat: 23, lng: 72.6 },
  { id: "c-chittagong", name: "Chittagong", country: "Bangladesh", lat: 22.4, lng: 91.8 },
  { id: "c-tokyo", name: "Tokyo", country: "Japan", lat: 35.7, lng: 139.7 },
  { id: "c-beijing", name: "Beijing", country: "China", lat: 39.9, lng: 116.4 },
  { id: "c-shanghai", name: "Shanghai", country: "China", lat: 31.2, lng: 121.5 },
  { id: "c-guangzhou", name: "Guangzhou", country: "China", lat: 23.1, lng: 113.3 },
  { id: "c-seoul", name: "Seoul", country: "South Korea", lat: 37.6, lng: 127 },
  { id: "c-hongkong", name: "Hong Kong", country: "China", lat: 22.3, lng: 114.2 },
  { id: "c-taipei", name: "Taipei", country: "Taiwan", lat: 25, lng: 121.5 },
  { id: "c-osaka", name: "Osaka", country: "Japan", lat: 34.7, lng: 135.5 },
  { id: "c-shenzhen", name: "Shenzhen", country: "China", lat: 22.5, lng: 114.1 },
  { id: "c-chengdu", name: "Chengdu", country: "China", lat: 30.7, lng: 104.1 },
  { id: "c-busan", name: "Busan", country: "South Korea", lat: 35.1, lng: 129 },
  { id: "c-ulaanbaatar", name: "Ulaanbaatar", country: "Mongolia", lat: 47.9, lng: 106.9 },
  { id: "c-kyoto", name: "Kyoto", country: "Japan", lat: 35, lng: 135.8 },
  { id: "c-wuhan", name: "Wuhan", country: "China", lat: 30.6, lng: 114.3 },
  { id: "c-chongqing", name: "Chongqing", country: "China", lat: 29.6, lng: 106.5 },
  { id: "c-xian", name: "Xi'an", country: "China", lat: 34.3, lng: 108.9 },
  { id: "c-sapporo", name: "Sapporo", country: "Japan", lat: 43.1, lng: 141.4 },
  { id: "c-fukuoka", name: "Fukuoka", country: "Japan", lat: 33.6, lng: 130.4 },
  { id: "c-nanjing", name: "Nanjing", country: "China", lat: 32.1, lng: 118.8 },
  { id: "c-tianjin", name: "Tianjin", country: "China", lat: 39.1, lng: 117.2 },
  { id: "c-pyongyang", name: "Pyongyang", country: "North Korea", lat: 39, lng: 125.7 },
  { id: "c-singapore", name: "Singapore", country: "Singapore", lat: 1.4, lng: 103.8 },
  { id: "c-bangkok", name: "Bangkok", country: "Thailand", lat: 13.8, lng: 100.5 },
  { id: "c-hcmc", name: "Ho Chi Minh City", country: "Vietnam", lat: 10.8, lng: 106.7 },
  { id: "c-jakarta", name: "Jakarta", country: "Indonesia", lat: -6.2, lng: 106.8 },
  { id: "c-manila", name: "Manila", country: "Philippines", lat: 14.6, lng: 121 },
  { id: "c-kualalumpur", name: "Kuala Lumpur", country: "Malaysia", lat: 3.1, lng: 101.7 },
  { id: "c-yangon", name: "Yangon", country: "Myanmar", lat: 16.9, lng: 96.2 },
  { id: "c-hanoi", name: "Hanoi", country: "Vietnam", lat: 21, lng: 105.8 },
  { id: "c-phnompenh", name: "Phnom Penh", country: "Cambodia", lat: 11.6, lng: 104.9 },
  { id: "c-surabaya", name: "Surabaya", country: "Indonesia", lat: -7.2, lng: 112.7 },
  { id: "c-cebu", name: "Cebu", country: "Philippines", lat: 10.3, lng: 123.9 },
  { id: "c-chiangmai", name: "Chiang Mai", country: "Thailand", lat: 18.8, lng: 99 },
  { id: "c-danang", name: "Da Nang", country: "Vietnam", lat: 16.1, lng: 108.2 },
  { id: "c-vientiane", name: "Vientiane", country: "Laos", lat: 18, lng: 102.6 },
  { id: "c-bandarwon", name: "Bandar Seri Begawan", country: "Brunei", lat: 4.9, lng: 114.9 },
  { id: "c-dili", name: "Dili", country: "Timor-Leste", lat: -8.6, lng: 125.6 },
  { id: "c-moscow", name: "Moscow", country: "Russia", lat: 55.8, lng: 37.6 },
  { id: "c-stpetersburg", name: "Saint Petersburg", country: "Russia", lat: 59.9, lng: 30.3 },
  { id: "c-almaty", name: "Almaty", country: "Kazakhstan", lat: 43.3, lng: 76.9 },
  { id: "c-tashkent", name: "Tashkent", country: "Uzbekistan", lat: 41.3, lng: 69.3 },
  { id: "c-bishkek", name: "Bishkek", country: "Kyrgyzstan", lat: 42.9, lng: 74.6 },
  { id: "c-novosibirsk", name: "Novosibirsk", country: "Russia", lat: 55, lng: 82.9 },
  { id: "c-yekaterinburg", name: "Yekaterinburg", country: "Russia", lat: 56.8, lng: 60.6 },
  { id: "c-astana", name: "Astana", country: "Kazakhstan", lat: 51.2, lng: 71.4 },
  { id: "c-dushanbe", name: "Dushanbe", country: "Tajikistan", lat: 38.6, lng: 68.8 },
  { id: "c-ashgabat", name: "Ashgabat", country: "Turkmenistan", lat: 37.9, lng: 58.4 },
  { id: "c-samarkand", name: "Samarkand", country: "Uzbekistan", lat: 39.6, lng: 67 },
  { id: "c-vladivostok", name: "Vladivostok", country: "Russia", lat: 43.1, lng: 131.9 },
  { id: "c-irkutsk", name: "Irkutsk", country: "Russia", lat: 52.3, lng: 104.3 },
  { id: "c-lagos", name: "Lagos", country: "Nigeria", lat: 6.5, lng: 3.4 },
  { id: "c-cairo", name: "Cairo", country: "Egypt", lat: 30, lng: 31.2 },
  { id: "c-nairobi", name: "Nairobi", country: "Kenya", lat: -1.3, lng: 36.8 },
  { id: "c-johannesburg", name: "Johannesburg", country: "South Africa", lat: -26.2, lng: 28 },
  { id: "c-capetown", name: "Cape Town", country: "South Africa", lat: -33.9, lng: 18.4 },
  { id: "c-casablanca", name: "Casablanca", country: "Morocco", lat: 33.6, lng: -7.6 },
  { id: "c-addisababa", name: "Addis Ababa", country: "Ethiopia", lat: 9, lng: 38.7 },
  { id: "c-accra", name: "Accra", country: "Ghana", lat: 5.6, lng: -0.2 },
  { id: "c-dakar", name: "Dakar", country: "Senegal", lat: 14.7, lng: -17.5 },
  { id: "c-kinshasa", name: "Kinshasa", country: "DR Congo", lat: -4.3, lng: 15.3 },
  { id: "c-abidjan", name: "Abidjan", country: "Ivory Coast", lat: 5.4, lng: -4 },
  { id: "c-khartoum", name: "Khartoum", country: "Sudan", lat: 15.6, lng: 32.5 },
  { id: "c-daressalaam", name: "Dar es Salaam", country: "Tanzania", lat: -6.8, lng: 39.3 },
  { id: "c-kampala", name: "Kampala", country: "Uganda", lat: 0.3, lng: 32.6 },
  { id: "c-harare", name: "Harare", country: "Zimbabwe", lat: -17.8, lng: 31 },
  { id: "c-lusaka", name: "Lusaka", country: "Zambia", lat: -15.4, lng: 28.3 },
  { id: "c-luanda", name: "Luanda", country: "Angola", lat: -8.8, lng: 13.2 },
  { id: "c-maputo", name: "Maputo", country: "Mozambique", lat: -25.9, lng: 32.6 },
  { id: "c-tunis", name: "Tunis", country: "Tunisia", lat: 36.8, lng: 10.2 },
  { id: "c-algiers", name: "Algiers", country: "Algeria", lat: 36.7, lng: 3.1 },
  { id: "c-kigali", name: "Kigali", country: "Rwanda", lat: -1.9, lng: 30.1 },
  { id: "c-douala", name: "Douala", country: "Cameroon", lat: 4.1, lng: 9.7 },
  { id: "c-bamako", name: "Bamako", country: "Mali", lat: 12.7, lng: -8 },
  { id: "c-abuja", name: "Abuja", country: "Nigeria", lat: 9.1, lng: 7.5 },
  { id: "c-windhoek", name: "Windhoek", country: "Namibia", lat: -22.6, lng: 17.1 },
  { id: "c-antananarivo", name: "Antananarivo", country: "Madagascar", lat: -18.9, lng: 47.5 },
  { id: "c-portlouis", name: "Port Louis", country: "Mauritius", lat: -20.2, lng: 57.5 },
  { id: "c-tripoli", name: "Tripoli", country: "Libya", lat: 32.9, lng: 13.2 },
  { id: "c-mogadishu", name: "Mogadishu", country: "Somalia", lat: 2, lng: 45.3 },
  { id: "c-conakry", name: "Conakry", country: "Guinea", lat: 9.5, lng: -13.7 },
  { id: "c-freetown", name: "Freetown", country: "Sierra Leone", lat: 8.5, lng: -13.2 },
  { id: "c-niamey", name: "Niamey", country: "Niger", lat: 13.5, lng: 2.1 },
  { id: "c-newyork", name: "New York", country: "USA", lat: 40.7, lng: -74 },
  { id: "c-losangeles", name: "Los Angeles", country: "USA", lat: 34.1, lng: -118.2 },
  { id: "c-chicago", name: "Chicago", country: "USA", lat: 41.9, lng: -87.6 },
  { id: "c-houston", name: "Houston", country: "USA", lat: 29.8, lng: -95.4 },
  { id: "c-miami", name: "Miami", country: "USA", lat: 25.8, lng: -80.2 },
  { id: "c-seattle", name: "Seattle", country: "USA", lat: 47.6, lng: -122.3 },
  { id: "c-boston", name: "Boston", country: "USA", lat: 42.4, lng: -71.1 },
  { id: "c-sanfrancisco", name: "San Francisco", country: "USA", lat: 37.8, lng: -122.4 },
  { id: "c-toronto", name: "Toronto", country: "Canada", lat: 43.7, lng: -79.4 },
  { id: "c-montreal", name: "Montréal", country: "Canada", lat: 45.5, lng: -73.6 },
  { id: "c-vancouver", name: "Vancouver", country: "Canada", lat: 49.3, lng: -123.1 },
  { id: "c-mexicocity", name: "Mexico City", country: "Mexico", lat: 19.4, lng: -99.1 },
  { id: "c-guadalajara", name: "Guadalajara", country: "Mexico", lat: 20.7, lng: -103.3 },
  { id: "c-denver", name: "Denver", country: "USA", lat: 39.7, lng: -104.9 },
  { id: "c-atlanta", name: "Atlanta", country: "USA", lat: 33.7, lng: -84.4 },
  { id: "c-washingtondc", name: "Washington D.C.", country: "USA", lat: 38.9, lng: -77 },
  { id: "c-dallas", name: "Dallas", country: "USA", lat: 32.8, lng: -96.8 },
  { id: "c-phoenix", name: "Phoenix", country: "USA", lat: 33.4, lng: -112.1 },
  { id: "c-portland", name: "Portland", country: "USA", lat: 45.5, lng: -122.7 },
  { id: "c-minneapolis", name: "Minneapolis", country: "USA", lat: 45, lng: -93.3 },
  { id: "c-neworleans", name: "New Orleans", country: "USA", lat: 30, lng: -90.1 },
  { id: "c-havana", name: "Havana", country: "Cuba", lat: 23.1, lng: -82.4 },
  { id: "c-sanjose", name: "San José", country: "Costa Rica", lat: 9.9, lng: -84.1 },
  { id: "c-calgary", name: "Calgary", country: "Canada", lat: 51, lng: -114.1 },
  { id: "c-santiagochile", name: "Santiago", country: "Chile", lat: -33.5, lng: -70.7 },
  { id: "c-saopaulo", name: "São Paulo", country: "Brazil", lat: -23.5, lng: -46.6 },
  { id: "c-riodejaneiro", name: "Rio de Janeiro", country: "Brazil", lat: -22.9, lng: -43.2 },
  { id: "c-buenosaires", name: "Buenos Aires", country: "Argentina", lat: -34.6, lng: -58.4 },
  { id: "c-lima", name: "Lima", country: "Peru", lat: -12, lng: -77 },
  { id: "c-bogota", name: "Bogotá", country: "Colombia", lat: 4.7, lng: -74.1 },
  { id: "c-medellin", name: "Medellín", country: "Colombia", lat: 6.3, lng: -75.6 },
  { id: "c-quito", name: "Quito", country: "Ecuador", lat: -0.2, lng: -78.5 },
  { id: "c-montevideo", name: "Montevideo", country: "Uruguay", lat: -34.9, lng: -56.2 },
  { id: "c-lapaz", name: "La Paz", country: "Bolivia", lat: -16.5, lng: -68.2 },
  { id: "c-asuncion", name: "Asunción", country: "Paraguay", lat: -25.3, lng: -57.6 },
  { id: "c-caracas", name: "Caracas", country: "Venezuela", lat: 10.5, lng: -66.9 },
  { id: "c-recife", name: "Recife", country: "Brazil", lat: -8.1, lng: -34.9 },
  { id: "c-brasilia", name: "Brasília", country: "Brazil", lat: -15.8, lng: -47.9 },
  { id: "c-guayaquil", name: "Guayaquil", country: "Ecuador", lat: -2.2, lng: -79.9 },
  { id: "c-puntaarenas", name: "Punta Arenas", country: "Chile", lat: -53.2, lng: -70.9 },
  { id: "c-sydney", name: "Sydney", country: "Australia", lat: -33.9, lng: 151.2 },
  { id: "c-melbourne", name: "Melbourne", country: "Australia", lat: -37.8, lng: 145 },
  { id: "c-brisbane", name: "Brisbane", country: "Australia", lat: -27.5, lng: 153 },
  { id: "c-perth", name: "Perth", country: "Australia", lat: -31.9, lng: 115.9 },
  { id: "c-auckland", name: "Auckland", country: "New Zealand", lat: -36.9, lng: 174.8 },
  { id: "c-wellington", name: "Wellington", country: "New Zealand", lat: -41.3, lng: 174.8 },
  { id: "c-adelaide", name: "Adelaide", country: "Australia", lat: -34.9, lng: 138.6 },
  { id: "c-christchurch", name: "Christchurch", country: "New Zealand", lat: -43.5, lng: 172.6 },
  { id: "c-suva", name: "Suva", country: "Fiji", lat: -18.1, lng: 178.4 },
  { id: "c-portmoresby", name: "Port Moresby", country: "Papua New Guinea", lat: -9.4, lng: 147.2 },
  { id: "c-noumea", name: "Nouméa", country: "New Caledonia", lat: -22.3, lng: 166.5 },
  { id: "c-longyear", name: "Longyearbyen", country: "Norway (Svalbard)", lat: 78.2, lng: 15.6 },
  { id: "c-anchorage", name: "Anchorage", country: "USA (Alaska)", lat: 61.2, lng: -149.9 },
  { id: "c-manchester", name: "Manchester", country: "United Kingdom", lat: 53.5, lng: -2.2 },
  { id: "c-birmingham", name: "Birmingham", country: "United Kingdom", lat: 52.5, lng: -1.9 },
  { id: "c-glasgow", name: "Glasgow", country: "United Kingdom", lat: 55.9, lng: -4.3 },
  { id: "c-edinburgh", name: "Edinburgh", country: "United Kingdom", lat: 55.9, lng: -3.2 },
  { id: "c-liverpool", name: "Liverpool", country: "United Kingdom", lat: 53.4, lng: -3 },
  { id: "c-bristol", name: "Bristol", country: "United Kingdom", lat: 51.5, lng: -2.6 },
  { id: "c-leeds", name: "Leeds", country: "United Kingdom", lat: 53.8, lng: -1.5 },
  { id: "c-sheffield", name: "Sheffield", country: "United Kingdom", lat: 53.4, lng: -1.5 },
  { id: "c-cardiff", name: "Cardiff", country: "United Kingdom", lat: 51.5, lng: -3.2 },
  { id: "c-belfast", name: "Belfast", country: "United Kingdom", lat: 54.6, lng: -5.9 },
  { id: "c-toulouse", name: "Toulouse", country: "France", lat: 43.6, lng: 1.4 },
  { id: "c-bordeaux", name: "Bordeaux", country: "France", lat: 44.8, lng: -0.6 },
  { id: "c-lyon", name: "Lyon", country: "France", lat: 45.7, lng: 4.8 },
  { id: "c-nice", name: "Nice", country: "France", lat: 43.7, lng: 7.3 },
  { id: "c-marseille", name: "Marseille", country: "France", lat: 43.3, lng: 5.4 },
  { id: "c-strasbourg", name: "Strasbourg", country: "France", lat: 48.6, lng: 7.8 },
  { id: "c-nantes", name: "Nantes", country: "France", lat: 47.2, lng: -1.6 },
  { id: "c-lille", name: "Lille", country: "France", lat: 50.6, lng: 3.1 },
  { id: "c-montpellier", name: "Montpellier", country: "France", lat: 43.6, lng: 3.9 },
  { id: "c-frankfurt", name: "Frankfurt", country: "Germany", lat: 50.1, lng: 8.7 },
  { id: "c-stuttgart", name: "Stuttgart", country: "Germany", lat: 48.8, lng: 9.2 },
  { id: "c-cologne", name: "Cologne", country: "Germany", lat: 50.9, lng: 6.9 },
  { id: "c-dusseldorf", name: "Düsseldorf", country: "Germany", lat: 51.2, lng: 6.8 },
  { id: "c-bremen", name: "Bremen", country: "Germany", lat: 53.1, lng: 8.8 },
  { id: "c-dresden", name: "Dresden", country: "Germany", lat: 51.1, lng: 13.7 },
  { id: "c-leipzig", name: "Leipzig", country: "Germany", lat: 51.3, lng: 12.4 },
  { id: "c-nuremberg", name: "Nuremberg", country: "Germany", lat: 49.5, lng: 11.1 },
  { id: "c-hannover", name: "Hannover", country: "Germany", lat: 52.4, lng: 9.7 },
  { id: "c-naples", name: "Naples", country: "Italy", lat: 40.8, lng: 14.3 },
  { id: "c-turin", name: "Turin", country: "Italy", lat: 45.1, lng: 7.7 },
  { id: "c-florence", name: "Florence", country: "Italy", lat: 43.8, lng: 11.2 },
  { id: "c-venice", name: "Venice", country: "Italy", lat: 45.4, lng: 12.3 },
  { id: "c-bologna", name: "Bologna", country: "Italy", lat: 44.5, lng: 11.3 },
  { id: "c-genoa", name: "Genoa", country: "Italy", lat: 44.4, lng: 8.9 },
  { id: "c-palermo", name: "Palermo", country: "Italy", lat: 38.1, lng: 13.4 },
  { id: "c-catania", name: "Catania", country: "Italy", lat: 37.5, lng: 15.1 },
  { id: "c-verona", name: "Verona", country: "Italy", lat: 45.4, lng: 11 },
  { id: "c-seville", name: "Seville", country: "Spain", lat: 37.4, lng: -5.9 },
  { id: "c-valencia", name: "Valencia", country: "Spain", lat: 39.5, lng: -0.4 },
  { id: "c-bilbao", name: "Bilbao", country: "Spain", lat: 43.3, lng: -2.9 },
  { id: "c-malaga", name: "Málaga", country: "Spain", lat: 36.7, lng: -4.4 },
  { id: "c-zaragoza", name: "Zaragoza", country: "Spain", lat: 41.7, lng: -0.9 },
  { id: "c-granada", name: "Granada", country: "Spain", lat: 37.2, lng: -3.6 },
  { id: "c-alicante", name: "Alicante", country: "Spain", lat: 38.3, lng: -0.5 },
  { id: "c-geneva", name: "Geneva", country: "Switzerland", lat: 46.2, lng: 6.1 },
  { id: "c-bern", name: "Bern", country: "Switzerland", lat: 46.9, lng: 7.4 },
  { id: "c-basel", name: "Basel", country: "Switzerland", lat: 47.6, lng: 7.6 },
  { id: "c-rotterdam", name: "Rotterdam", country: "Netherlands", lat: 51.9, lng: 4.5 },
  { id: "c-thehague", name: "The Hague", country: "Netherlands", lat: 52.1, lng: 4.3 },
  { id: "c-utrecht", name: "Utrecht", country: "Netherlands", lat: 52.1, lng: 5.1 },
  { id: "c-antwerp", name: "Antwerp", country: "Belgium", lat: 51.2, lng: 4.4 },
  { id: "c-ghent", name: "Ghent", country: "Belgium", lat: 51.1, lng: 3.7 },
  { id: "c-gothenburg", name: "Gothenburg", country: "Sweden", lat: 57.7, lng: 12 },
  { id: "c-malmo", name: "Malmö", country: "Sweden", lat: 55.6, lng: 13 },
  { id: "c-bergen", name: "Bergen", country: "Norway", lat: 60.4, lng: 5.3 },
  { id: "c-trondheim", name: "Trondheim", country: "Norway", lat: 63.4, lng: 10.4 },
  { id: "c-tampere", name: "Tampere", country: "Finland", lat: 61.5, lng: 23.8 },
  { id: "c-turku", name: "Turku", country: "Finland", lat: 60.5, lng: 22.3 },
  { id: "c-aarhus", name: "Aarhus", country: "Denmark", lat: 56.2, lng: 10.2 },
  { id: "c-odense", name: "Odense", country: "Denmark", lat: 55.4, lng: 10.4 },
  { id: "c-linkoping", name: "Linköping", country: "Sweden", lat: 58.4, lng: 15.6 },
  { id: "c-krakow", name: "Kraków", country: "Poland", lat: 50.1, lng: 20 },
  { id: "c-lodz", name: "Łódź", country: "Poland", lat: 51.8, lng: 19.5 },
  { id: "c-wroclaw", name: "Wrocław", country: "Poland", lat: 51.1, lng: 17 },
  { id: "c-poznan", name: "Poznań", country: "Poland", lat: 52.4, lng: 17 },
  { id: "c-gdansk", name: "Gdańsk", country: "Poland", lat: 54.4, lng: 18.6 },
  { id: "c-katowice", name: "Katowice", country: "Poland", lat: 50.3, lng: 19 },
  { id: "c-split", name: "Split", country: "Croatia", lat: 43.5, lng: 16.4 },
  { id: "c-sarajevo", name: "Sarajevo", country: "Bosnia", lat: 43.8, lng: 18.4 },
  { id: "c-skopje", name: "Skopje", country: "North Macedonia", lat: 42, lng: 21.4 },
  { id: "c-tirana", name: "Tirana", country: "Albania", lat: 41.3, lng: 19.8 },
  { id: "c-podgorica", name: "Podgorica", country: "Montenegro", lat: 42.4, lng: 19.3 },
  { id: "c-pristina", name: "Pristina", country: "Kosovo", lat: 42.7, lng: 21.2 },
  { id: "c-bratislava", name: "Bratislava", country: "Slovakia", lat: 48.1, lng: 17.1 },
  { id: "c-brno", name: "Brno", country: "Czech Republic", lat: 49.2, lng: 16.6 },
  { id: "c-debrecen", name: "Debrecen", country: "Hungary", lat: 47.5, lng: 21.6 },
  { id: "c-cluj", name: "Cluj-Napoca", country: "Romania", lat: 46.8, lng: 23.6 },
  { id: "c-iasi", name: "Iași", country: "Romania", lat: 47.2, lng: 27.6 },
  { id: "c-timisoara", name: "Timișoara", country: "Romania", lat: 45.8, lng: 21.2 },
  { id: "c-novisad", name: "Novi Sad", country: "Serbia", lat: 45.3, lng: 19.8 },
  { id: "c-thessaloniki", name: "Thessaloniki", country: "Greece", lat: 40.6, lng: 23 },
  { id: "c-patras", name: "Patras", country: "Greece", lat: 38.2, lng: 21.7 },
  { id: "c-luxembourg", name: "Luxembourg City", country: "Luxembourg", lat: 49.6, lng: 6.1 },
  { id: "c-andorra", name: "Andorra la Vella", country: "Andorra", lat: 42.5, lng: 1.5 },
  { id: "c-monaco", name: "Monaco", country: "Monaco", lat: 43.7, lng: 7.4 },
  { id: "c-izmir", name: "İzmir", country: "Turkey", lat: 38.4, lng: 27.1 },
  { id: "c-bursa", name: "Bursa", country: "Turkey", lat: 40.2, lng: 29.1 },
  { id: "c-antalya", name: "Antalya", country: "Turkey", lat: 36.9, lng: 30.7 },
  { id: "c-isfahan", name: "Isfahan", country: "Iran", lat: 32.7, lng: 51.7 },
  { id: "c-mashhad", name: "Mashhad", country: "Iran", lat: 36.3, lng: 59.6 },
  { id: "c-shiraz", name: "Shiraz", country: "Iran", lat: 29.6, lng: 52.5 },
  { id: "c-tabriz", name: "Tabriz", country: "Iran", lat: 38.1, lng: 46.3 },
  { id: "c-jerusalem", name: "Jerusalem", country: "Israel", lat: 31.8, lng: 35.2 },
  { id: "c-haifa", name: "Haifa", country: "Israel", lat: 32.8, lng: 35 },
  { id: "c-basra", name: "Basra", country: "Iraq", lat: 30.5, lng: 47.8 },
  { id: "c-mosul", name: "Mosul", country: "Iraq", lat: 36.3, lng: 43.1 },
  { id: "c-erbil", name: "Erbil", country: "Iraq", lat: 36.2, lng: 44 },
  { id: "c-aleppo", name: "Aleppo", country: "Syria", lat: 36.2, lng: 37.2 },
  { id: "c-aden", name: "Aden", country: "Yemen", lat: 12.8, lng: 45 },
  { id: "c-salalah", name: "Salalah", country: "Oman", lat: 17, lng: 54.1 },
  { id: "c-jaipur", name: "Jaipur", country: "India", lat: 26.9, lng: 75.8 },
  { id: "c-surat", name: "Surat", country: "India", lat: 21.2, lng: 72.8 },
  { id: "c-lucknow", name: "Lucknow", country: "India", lat: 26.9, lng: 80.9 },
  { id: "c-nagpur", name: "Nagpur", country: "India", lat: 21.1, lng: 79.1 },
  { id: "c-indore", name: "Indore", country: "India", lat: 22.7, lng: 75.9 },
  { id: "c-bhopal", name: "Bhopal", country: "India", lat: 23.3, lng: 77.4 },
  { id: "c-kochi", name: "Kochi", country: "India", lat: 9.9, lng: 76.3 },
  { id: "c-coimbatore", name: "Coimbatore", country: "India", lat: 11, lng: 77 },
  { id: "c-visakhapatnam", name: "Visakhapatnam", country: "India", lat: 17.7, lng: 83.3 },
  { id: "c-vadodara", name: "Vadodara", country: "India", lat: 22.3, lng: 73.2 },
  { id: "c-agra", name: "Agra", country: "India", lat: 27.2, lng: 78 },
  { id: "c-varanasi", name: "Varanasi", country: "India", lat: 25.3, lng: 83 },
  { id: "c-kanpur", name: "Kanpur", country: "India", lat: 26.5, lng: 80.3 },
  { id: "c-patna", name: "Patna", country: "India", lat: 25.6, lng: 85.1 },
  { id: "c-ranchi", name: "Ranchi", country: "India", lat: 23.4, lng: 85.3 },
  { id: "c-thiruvananthapuram", name: "Thiruvananthapuram", country: "India", lat: 8.5, lng: 76.9 },
  { id: "c-faisalabad", name: "Faisalabad", country: "Pakistan", lat: 31.4, lng: 73.1 },
  { id: "c-multan", name: "Multan", country: "Pakistan", lat: 30.2, lng: 71.5 },
  { id: "c-peshawar", name: "Peshawar", country: "Pakistan", lat: 34, lng: 71.6 },
  { id: "c-quetta", name: "Quetta", country: "Pakistan", lat: 30.2, lng: 67 },
  { id: "c-rajshahi", name: "Rajshahi", country: "Bangladesh", lat: 24.4, lng: 88.6 },
  { id: "c-khulna", name: "Khulna", country: "Bangladesh", lat: 22.8, lng: 89.6 },
  { id: "c-kandy", name: "Kandy", country: "Sri Lanka", lat: 7.3, lng: 80.6 },
  { id: "c-pokhara", name: "Pokhara", country: "Nepal", lat: 28.2, lng: 84 },
  { id: "c-yokohama", name: "Yokohama", country: "Japan", lat: 35.4, lng: 139.6 },
  { id: "c-nagoya", name: "Nagoya", country: "Japan", lat: 35.2, lng: 136.9 },
  { id: "c-hiroshima", name: "Hiroshima", country: "Japan", lat: 34.4, lng: 132.5 },
  { id: "c-sendai", name: "Sendai", country: "Japan", lat: 38.3, lng: 141 },
  { id: "c-kobe", name: "Kobe", country: "Japan", lat: 34.7, lng: 135.2 },
  { id: "c-kawasaki", name: "Kawasaki", country: "Japan", lat: 35.5, lng: 139.7 },
  { id: "c-naha", name: "Naha", country: "Japan", lat: 26.2, lng: 127.7 },
  { id: "c-incheon", name: "Incheon", country: "South Korea", lat: 37.5, lng: 126.7 },
  { id: "c-daegu", name: "Daegu", country: "South Korea", lat: 35.9, lng: 128.6 },
  { id: "c-daejeon", name: "Daejeon", country: "South Korea", lat: 36.4, lng: 127.4 },
  { id: "c-harbin", name: "Harbin", country: "China", lat: 45.8, lng: 126.5 },
  { id: "c-changsha", name: "Changsha", country: "China", lat: 28.2, lng: 113 },
  { id: "c-kunming", name: "Kunming", country: "China", lat: 25, lng: 102.7 },
  { id: "c-zhengzhou", name: "Zhengzhou", country: "China", lat: 34.8, lng: 113.6 },
  { id: "c-hangzhou", name: "Hangzhou", country: "China", lat: 30.3, lng: 120.2 },
  { id: "c-qingdao", name: "Qingdao", country: "China", lat: 36.1, lng: 120.4 },
  { id: "c-jinan", name: "Jinan", country: "China", lat: 36.7, lng: 117 },
  { id: "c-urumqi", name: "Ürümqi", country: "China", lat: 43.8, lng: 87.6 },
  { id: "c-dalian", name: "Dalian", country: "China", lat: 38.9, lng: 121.6 },
  { id: "c-fuzhou", name: "Fuzhou", country: "China", lat: 26.1, lng: 119.3 },
  { id: "c-hefei", name: "Hefei", country: "China", lat: 31.9, lng: 117.3 },
  { id: "c-lhasa", name: "Lhasa", country: "China (Tibet)", lat: 29.7, lng: 91.1 },
  { id: "c-lanzhouCity", name: "Lanzhou", country: "China", lat: 36.1, lng: 103.8 },
  { id: "c-macau", name: "Macau", country: "China", lat: 22.2, lng: 113.5 },
  { id: "c-medan", name: "Medan", country: "Indonesia", lat: 3.6, lng: 98.7 },
  { id: "c-bandung", name: "Bandung", country: "Indonesia", lat: -6.9, lng: 107.6 },
  { id: "c-semarang", name: "Semarang", country: "Indonesia", lat: -7, lng: 110.4 },
  { id: "c-makassar", name: "Makassar", country: "Indonesia", lat: -5.1, lng: 119.4 },
  { id: "c-palembang", name: "Palembang", country: "Indonesia", lat: -3, lng: 104.8 },
  { id: "c-quezon", name: "Quezon City", country: "Philippines", lat: 14.7, lng: 121.1 },
  { id: "c-davao", name: "Davao", country: "Philippines", lat: 7.1, lng: 125.6 },
  { id: "c-mandalay", name: "Mandalay", country: "Myanmar", lat: 22, lng: 96.1 },
  { id: "c-batam", name: "Batam", country: "Indonesia", lat: 1.1, lng: 104 },
  { id: "c-hue", name: "Hué", country: "Vietnam", lat: 16.5, lng: 107.6 },
  { id: "c-nhatrang", name: "Nha Trang", country: "Vietnam", lat: 12.2, lng: 109.2 },
  { id: "c-siemsreap", name: "Siem Reap", country: "Cambodia", lat: 13.4, lng: 103.9 },
  { id: "c-luangprabang", name: "Luang Prabang", country: "Laos", lat: 19.9, lng: 102.1 },
  { id: "c-kotakinabalu", name: "Kota Kinabalu", country: "Malaysia", lat: 5.9, lng: 116.1 },
  { id: "c-penang", name: "Penang", country: "Malaysia", lat: 5.4, lng: 100.3 },
  { id: "c-kazan", name: "Kazan", country: "Russia", lat: 55.8, lng: 49.1 },
  { id: "c-nizhnynovg", name: "Nizhny Novgorod", country: "Russia", lat: 56.3, lng: 44 },
  { id: "c-samara", name: "Samara", country: "Russia", lat: 53.2, lng: 50.2 },
  { id: "c-omsk", name: "Omsk", country: "Russia", lat: 55, lng: 73.4 },
  { id: "c-krasnoyarsk", name: "Krasnoyarsk", country: "Russia", lat: 56, lng: 92.8 },
  { id: "c-chelyabinsk", name: "Chelyabinsk", country: "Russia", lat: 55.2, lng: 61.4 },
  { id: "c-ufa", name: "Ufa", country: "Russia", lat: 54.7, lng: 56 },
  { id: "c-perm", name: "Perm", country: "Russia", lat: 58, lng: 56.3 },
  { id: "c-volgograd", name: "Volgograd", country: "Russia", lat: 48.7, lng: 44.5 },
  { id: "c-rostov", name: "Rostov-on-Don", country: "Russia", lat: 47.2, lng: 39.7 },
  { id: "c-krasnodar", name: "Krasnodar", country: "Russia", lat: 45.1, lng: 38.9 },
  { id: "c-namangan", name: "Namangan", country: "Uzbekistan", lat: 41, lng: 71.7 },
  { id: "c-andijan", name: "Andijan", country: "Uzbekistan", lat: 40.8, lng: 72.3 },
  { id: "c-shymkent", name: "Shymkent", country: "Kazakhstan", lat: 42.3, lng: 69.6 },
  { id: "c-kano", name: "Kano", country: "Nigeria", lat: 12, lng: 8.5 },
  { id: "c-ibadan", name: "Ibadan", country: "Nigeria", lat: 7.4, lng: 3.9 },
  { id: "c-portharcourt", name: "Port Harcourt", country: "Nigeria", lat: 4.8, lng: 7.1 },
  { id: "c-enugu", name: "Enugu", country: "Nigeria", lat: 6.4, lng: 7.5 },
  { id: "c-alexandria", name: "Alexandria", country: "Egypt", lat: 31.2, lng: 29.9 },
  { id: "c-giza", name: "Giza", country: "Egypt", lat: 30, lng: 31.2 },
  { id: "c-luxor", name: "Luxor", country: "Egypt", lat: 25.7, lng: 32.6 },
  { id: "c-marrakech", name: "Marrakech", country: "Morocco", lat: 31.6, lng: -8 },
  { id: "c-fez", name: "Fez", country: "Morocco", lat: 34, lng: -5 },
  { id: "c-tangier", name: "Tangier", country: "Morocco", lat: 35.8, lng: -5.8 },
  { id: "c-rabat", name: "Rabat", country: "Morocco", lat: 34, lng: -6.8 },
  { id: "c-agadir", name: "Agadir", country: "Morocco", lat: 30.4, lng: -9.6 },
  { id: "c-durban", name: "Durban", country: "South Africa", lat: -29.9, lng: 31 },
  { id: "c-pretoria", name: "Pretoria", country: "South Africa", lat: -25.7, lng: 28.2 },
  { id: "c-portelizabeth", name: "Port Elizabeth", country: "South Africa", lat: -33.9, lng: 25.6 },
  { id: "c-bloemfontein", name: "Bloemfontein", country: "South Africa", lat: -29.1, lng: 26.2 },
  { id: "c-kumasi", name: "Kumasi", country: "Ghana", lat: 6.7, lng: -1.6 },
  { id: "c-mombasa", name: "Mombasa", country: "Kenya", lat: -4.1, lng: 39.7 },
  { id: "c-nakuru", name: "Nakuru", country: "Kenya", lat: -0.3, lng: 36.1 },
  { id: "c-mwanza", name: "Mwanza", country: "Tanzania", lat: -2.5, lng: 32.9 },
  { id: "c-arusha", name: "Arusha", country: "Tanzania", lat: -3.4, lng: 36.7 },
  { id: "c-dodoma", name: "Dodoma", country: "Tanzania", lat: -6.2, lng: 35.7 },
  { id: "c-zanzibar", name: "Zanzibar City", country: "Tanzania", lat: -6.2, lng: 39.2 },
  { id: "c-lubumbashi", name: "Lubumbashi", country: "DR Congo", lat: -11.7, lng: 27.5 },
  { id: "c-diresawa", name: "Dire Dawa", country: "Ethiopia", lat: 9.6, lng: 41.9 },
  { id: "c-mekelle", name: "Mekelle", country: "Ethiopia", lat: 13.5, lng: 39.5 },
  { id: "c-omdurman", name: "Omdurman", country: "Sudan", lat: 15.6, lng: 32.5 },
  { id: "c-lome", name: "Lomé", country: "Togo", lat: 6.1, lng: 1.2 },
  { id: "c-cotonou", name: "Cotonou", country: "Benin", lat: 6.4, lng: 2.4 },
  { id: "c-abuja2", name: "Abuja", country: "Nigeria", lat: 9.1, lng: 7.5 },
  { id: "c-yaounde", name: "Yaoundé", country: "Cameroon", lat: 3.9, lng: 11.5 },
  { id: "c-bulawayo", name: "Bulawayo", country: "Zimbabwe", lat: -20.2, lng: 28.6 },
  { id: "c-blantyre", name: "Blantyre", country: "Malawi", lat: -15.8, lng: 35 },
  { id: "c-lilongwe", name: "Lilongwe", country: "Malawi", lat: -14, lng: 33.8 },
  { id: "c-beira", name: "Beira", country: "Mozambique", lat: -19.8, lng: 34.8 },
  { id: "c-djibouti", name: "Djibouti", country: "Djibouti", lat: 11.6, lng: 43.1 },
  { id: "c-asmara", name: "Asmara", country: "Eritrea", lat: 15.3, lng: 38.9 },
  { id: "c-juba", name: "Juba", country: "South Sudan", lat: 4.9, lng: 31.6 },
  { id: "c-ouagadougou", name: "Ouagadougou", country: "Burkina Faso", lat: 12.4, lng: -1.5 },
  { id: "c-nouakchott", name: "Nouakchott", country: "Mauritania", lat: 18.1, lng: -15.9 },
  { id: "c-banjul", name: "Banjul", country: "Gambia", lat: 13.5, lng: -16.6 },
  { id: "c-bissau", name: "Bissau", country: "Guinea-Bissau", lat: 11.9, lng: -15.6 },
  { id: "c-praia", name: "Praia", country: "Cape Verde", lat: 14.9, lng: -23.5 },
  { id: "c-saoTome", name: "São Tomé", country: "São Tomé & P.", lat: 0.3, lng: 6.7 },
  { id: "c-libreville", name: "Libreville", country: "Gabon", lat: 0.4, lng: 9.5 },
  { id: "c-brazzaville", name: "Brazzaville", country: "Republic of Congo", lat: -4.3, lng: 15.3 },
  { id: "c-nashville", name: "Nashville", country: "USA", lat: 36.2, lng: -86.8 },
  { id: "c-baltimore", name: "Baltimore", country: "USA", lat: 39.3, lng: -76.6 },
  { id: "c-saltlakecity", name: "Salt Lake City", country: "USA", lat: 40.8, lng: -111.9 },
  { id: "c-kansascity", name: "Kansas City", country: "USA", lat: 39.1, lng: -94.6 },
  { id: "c-stlouis", name: "St. Louis", country: "USA", lat: 38.6, lng: -90.2 },
  { id: "c-pittsburgh", name: "Pittsburgh", country: "USA", lat: 40.4, lng: -80 },
  { id: "c-austin", name: "Austin", country: "USA", lat: 30.3, lng: -97.7 },
  { id: "c-raleigh", name: "Raleigh", country: "USA", lat: 35.8, lng: -78.6 },
  { id: "c-tampa", name: "Tampa", country: "USA", lat: 27.9, lng: -82.5 },
  { id: "c-orlando", name: "Orlando", country: "USA", lat: 28.5, lng: -81.4 },
  { id: "c-memphis", name: "Memphis", country: "USA", lat: 35.1, lng: -90.1 },
  { id: "c-sanantonio", name: "San Antonio", country: "USA", lat: 29.4, lng: -98.5 },
  { id: "c-indianapolis", name: "Indianapolis", country: "USA", lat: 39.8, lng: -86.2 },
  { id: "c-sacramento", name: "Sacramento", country: "USA", lat: 38.6, lng: -121.5 },
  { id: "c-columbus", name: "Columbus", country: "USA", lat: 40, lng: -82.9 },
  { id: "c-charlotte", name: "Charlotte", country: "USA", lat: 35.2, lng: -80.8 },
  { id: "c-detroit", name: "Detroit", country: "USA", lat: 42.3, lng: -83 },
  { id: "c-oklahomacity", name: "Oklahoma City", country: "USA", lat: 35.5, lng: -97.5 },
  { id: "c-honolulu", name: "Honolulu", country: "USA (Hawaii)", lat: 21.3, lng: -157.8 },
  { id: "c-ottawa", name: "Ottawa", country: "Canada", lat: 45.4, lng: -75.7 },
  { id: "c-edmonton", name: "Edmonton", country: "Canada", lat: 53.5, lng: -113.5 },
  { id: "c-winnipeg", name: "Winnipeg", country: "Canada", lat: 49.9, lng: -97.1 },
  { id: "c-quebeccity", name: "Québec City", country: "Canada", lat: 46.8, lng: -71.2 },
  { id: "c-monterrey", name: "Monterrey", country: "Mexico", lat: 25.7, lng: -100.3 },
  { id: "c-tijuana", name: "Tijuana", country: "Mexico", lat: 32.5, lng: -117 },
  { id: "c-puebla", name: "Puebla", country: "Mexico", lat: 19, lng: -98.2 },
  { id: "c-merida", name: "Mérida", country: "Mexico", lat: 21, lng: -89.6 },
  { id: "c-cancun", name: "Cancún", country: "Mexico", lat: 21.2, lng: -86.8 },
  { id: "c-guatemalacity", name: "Guatemala City", country: "Guatemala", lat: 14.6, lng: -90.5 },
  { id: "c-tegucigalpa", name: "Tegucigalpa", country: "Honduras", lat: 14.1, lng: -87.2 },
  { id: "c-managua", name: "Managua", country: "Nicaragua", lat: 12.1, lng: -86.3 },
  { id: "c-panamacity", name: "Panama City", country: "Panama", lat: 8.9, lng: -79.5 },
  { id: "c-sansalvador", name: "San Salvador", country: "El Salvador", lat: 13.7, lng: -89.2 },
  { id: "c-santodomingo", name: "Santo Domingo", country: "Dom. Republic", lat: 18.5, lng: -70 },
  { id: "c-portauprince", name: "Port-au-Prince", country: "Haiti", lat: 18.5, lng: -72.3 },
  { id: "c-kingston", name: "Kingston", country: "Jamaica", lat: 18, lng: -76.8 },
  { id: "c-sanjuan", name: "San Juan", country: "Puerto Rico", lat: 18.5, lng: -66.1 },
  { id: "c-nassau", name: "Nassau", country: "Bahamas", lat: 25.1, lng: -77.3 },
  { id: "c-georgetowngy", name: "Georgetown", country: "Guyana", lat: 6.8, lng: -58.2 },
  { id: "c-paramaribo", name: "Paramaribo", country: "Suriname", lat: 5.9, lng: -55.2 },
  { id: "c-bridgetown", name: "Bridgetown", country: "Barbados", lat: 13.1, lng: -59.6 },
  { id: "c-portofspain", name: "Port of Spain", country: "Trinidad", lat: 10.7, lng: -61.5 },
  { id: "c-salvador", name: "Salvador", country: "Brazil", lat: -12.9, lng: -38.5 },
  { id: "c-fortaleza", name: "Fortaleza", country: "Brazil", lat: -3.7, lng: -38.5 },
  { id: "c-manaus", name: "Manaus", country: "Brazil", lat: -3.1, lng: -60 },
  { id: "c-belem", name: "Belém", country: "Brazil", lat: -1.5, lng: -48.5 },
  { id: "c-curitiba", name: "Curitiba", country: "Brazil", lat: -25.4, lng: -49.3 },
  { id: "c-portoalegre", name: "Porto Alegre", country: "Brazil", lat: -30, lng: -51.2 },
  { id: "c-goiania", name: "Goiânia", country: "Brazil", lat: -16.7, lng: -49.3 },
  { id: "c-belohorizonte", name: "Belo Horizonte", country: "Brazil", lat: -19.9, lng: -43.9 },
  { id: "c-cordoba", name: "Córdoba", country: "Argentina", lat: -31.4, lng: -64.2 },
  { id: "c-rosario", name: "Rosario", country: "Argentina", lat: -32.9, lng: -60.7 },
  { id: "c-mendoza", name: "Mendoza", country: "Argentina", lat: -32.9, lng: -68.8 },
  { id: "c-tucuman", name: "Tucumán", country: "Argentina", lat: -26.8, lng: -65.2 },
  { id: "c-cali", name: "Cali", country: "Colombia", lat: 3.4, lng: -76.5 },
  { id: "c-barranquilla", name: "Barranquilla", country: "Colombia", lat: 11, lng: -74.8 },
  { id: "c-cartagena", name: "Cartagena", country: "Colombia", lat: 10.4, lng: -75.5 },
  { id: "c-maracaibo", name: "Maracaibo", country: "Venezuela", lat: 10.6, lng: -71.6 },
  { id: "c-valenciaVE", name: "Valencia", country: "Venezuela", lat: 10.2, lng: -68 },
  { id: "c-arequipa", name: "Arequipa", country: "Peru", lat: -16.4, lng: -71.5 },
  { id: "c-trujilloPE", name: "Trujillo", country: "Peru", lat: -8.1, lng: -79 },
  { id: "c-valparaiso", name: "Valparaíso", country: "Chile", lat: -33, lng: -71.6 },
  { id: "c-concepcion", name: "Concepción", country: "Chile", lat: -36.8, lng: -73 },
  { id: "c-santacruz", name: "Santa Cruz", country: "Bolivia", lat: -17.8, lng: -63.2 },
  { id: "c-cochabamba", name: "Cochabamba", country: "Bolivia", lat: -17.4, lng: -66.2 },
  { id: "c-cuencaEC", name: "Cuenca", country: "Ecuador", lat: -2.9, lng: -79 },
  { id: "c-cayenne", name: "Cayenne", country: "French Guiana", lat: 4.9, lng: -52.3 },
  { id: "c-goldcoast", name: "Gold Coast", country: "Australia", lat: -28, lng: 153.4 },
  { id: "c-canberra", name: "Canberra", country: "Australia", lat: -35.3, lng: 149.1 },
  { id: "c-hobart", name: "Hobart", country: "Australia", lat: -42.9, lng: 147.3 },
  { id: "c-darwin", name: "Darwin", country: "Australia", lat: -12.5, lng: 130.8 },
  { id: "c-townsville", name: "Townsville", country: "Australia", lat: -19.3, lng: 146.8 },
  { id: "c-cairns", name: "Cairns", country: "Australia", lat: -16.9, lng: 145.8 },
  { id: "c-newcastle", name: "Newcastle", country: "Australia", lat: -32.9, lng: 151.8 },
  { id: "c-hamilton", name: "Hamilton", country: "New Zealand", lat: -37.8, lng: 175.3 },
  { id: "c-tauranga", name: "Tauranga", country: "New Zealand", lat: -37.7, lng: 176.2 },
  { id: "c-dunedin", name: "Dunedin", country: "New Zealand", lat: -45.9, lng: 170.5 },
  { id: "c-papeete", name: "Papeete", country: "French Polynesia", lat: -17.5, lng: -149.6 },
  { id: "c-nadi", name: "Nadi", country: "Fiji", lat: -17.8, lng: 177.4 },
  { id: "c-apia", name: "Apia", country: "Samoa", lat: -13.8, lng: -171.8 },
  { id: "c-portvila", name: "Port Vila", country: "Vanuatu", lat: -17.7, lng: 168.3 }
];
function normalize(s) {
  return s.normalize("NFD").replace(new RegExp("\\p{M}", "gu"), "").toLowerCase();
}
var _normalized = CITIES.map((city) => ({
  city,
  n: normalize(city.name),
  c: normalize(city.country)
}));
function searchCities(query, limit = 8) {
  const q = normalize(query.trim());
  if (q.length < 1) return [];
  return _normalized.map(({ city, n, c }) => {
    let score = 0;
    if (n === q) score = 100;
    else if (n.startsWith(q)) score = 80;
    else if (n.includes(q)) score = 60;
    else if (c.startsWith(q)) score = 40;
    else if (c.includes(q)) score = 20;
    return { city, score };
  }).filter((r) => r.score > 0).sort((a, b) => b.score - a.score || a.city.name.localeCompare(b.city.name)).slice(0, limit).map((r) => r.city);
}
function getCityById(id) {
  return CITIES.find((c) => c.id === id);
}
function climateFor(lat) {
  const a = Math.abs(lat);
  if (a > 66) return "Polar / subarctic";
  if (a > 55) return "Cool maritime";
  if (a > 45) return "Temperate";
  if (a > 35) return "Warm temperate";
  if (a > 23) return "Subtropical";
  if (a > 10) return "Tropical seasonal";
  return "Tropical equatorial";
}
function economyFor(ep, wc) {
  if (ep > 0.72) return wc > 0.6 ? "High-pressure, finance" : "Expensive, fragmented";
  if (ep > 0.55) return wc > 0.6 ? "Growth-driven" : "Mixed, service";
  if (ep > 0.38) return wc > 0.5 ? "Work-centred" : "Balanced, varied";
  if (ep > 0.2) return "Informal, communal";
  return "Emerging, mobile";
}
function cultureFor(si, pol) {
  if (si > 0.72) return pol > 0.5 ? "Dense, expressive" : "Communal, vibrant";
  if (si > 0.5) return pol > 0.5 ? "Sociable, fast-paced" : "Warm, layered";
  if (si > 0.3) return pol > 0.5 ? "Measured, reserved" : "Quiet, traditional";
  return "Sparse, introspective";
}
function densityFor(pol) {
  if (pol > 0.62) return "Dense";
  if (pol > 0.34) return "Moderate";
  return "Sparse";
}
function deriveCityTexture(city) {
  const ws = buildWorldSeed(city.id, city.lat, city.lng);
  const hexTag = city.id.slice(2, 5).toUpperCase();
  const seedStr = `0x${(ws.seed >>> 0).toString(16).toUpperCase().slice(0, 4)}-${hexTag}`;
  return {
    climate: climateFor(city.lat),
    economy: economyFor(ws.economicPressure, ws.workCulture),
    culture: cultureFor(ws.socialIntensity, ws.paceOfLife),
    density: densityFor(ws.paceOfLife),
    seed: seedStr
  };
}
var FEATURED_CITIES = [
  CITIES.find((c) => c.id === "c-iasi") ?? CITIES[0],
  CITIES.find((c) => c.id === "c-tokyo") ?? CITIES[0],
  CITIES.find((c) => c.id === "c-newyork") ?? CITIES[0],
  CITIES.find((c) => c.id === "c-saopaulo") ?? CITIES[0],
  CITIES.find((c) => c.id === "c-london") ?? CITIES[0],
  CITIES.find((c) => c.id === "c-mumbai") ?? CITIES[0],
  CITIES.find((c) => c.id === "c-cairo") ?? CITIES[0],
  CITIES.find((c) => c.id === "c-sydney") ?? CITIES[0]
];

// src/lib/simulation/constants.ts
var DAY_PHASES = [
  "earlyMorning",
  "lateMorning",
  "earlyNoon",
  "lateNoon",
  "earlyEvening",
  "lateEvening",
  "night",
  "lateNight"
];
var PHASE_COUNT = DAY_PHASES.length;
var PHASES_PER_DAY = 8;
var DAYS_PER_WEEK = 7;
function toSimPhase(phase) {
  if (phase === "earlyMorning" || phase === "lateMorning") return "morning";
  if (phase === "earlyNoon" || phase === "lateNoon") return "afternoon";
  if (phase === "earlyEvening" || phase === "lateEvening") return "evening";
  return "night";
}
var PHASE_LABELS = {
  earlyMorning: "Early Morning",
  lateMorning: "Late Morning",
  earlyNoon: "Early Noon",
  lateNoon: "Late Noon",
  earlyEvening: "Early Evening",
  lateEvening: "Late Evening",
  night: "Night",
  lateNight: "Late Night"
};
var RENT_PHASE = "night";
var FEED_MAX = 20;
var MEMORIES_MAX = 5;

// src/lib/simulation/narrator.ts
var ROLE_ACTION = {
  Architect: {
    work: ["Reviewing blueprints", "Drafting site plans", "On a client call", "Running structural calculations"],
    socialize: ["Networking at a design event", "Coffee with a colleague", "Discussing a project over lunch"],
    relax: ["Sketching in a notebook", "Browsing architecture blogs", "Taking a long walk"],
    eat: ["Grabbing a quick lunch", "Eating at the studio desk"],
    sleep: ["Catching up on rest", "Sleeping through a rare quiet night"]
  },
  Bartender: {
    work: ["Mixing drinks behind the bar", "Closing the bar late", "Setting up for the evening shift"],
    socialize: ["Catching up with regulars", "Out with coworkers after shift"],
    relax: ["Watching football at home", "Napping before the evening shift"],
    eat: ["Eating before the shift", "Quick takeaway after closing"],
    sleep: ["Sleeping in after a late night", "Resting between shifts"]
  },
  Researcher: {
    work: ["Deep in reading at the library", "Running an analysis", "Writing a paper", "Reviewing citations"],
    socialize: ["Discussing findings with a peer", "At a quiet café with a colleague"],
    relax: ["Reading fiction for once", "A slow morning walk", "Listening to a podcast"],
    eat: ["Eating at the desk", "A quick café lunch"],
    sleep: ["Sleeping early for a change", "Recovering from an intense week"]
  },
  Florist: {
    work: ["Arranging a wedding order", "Opening the shop", "Replenishing stock", "Processing deliveries"],
    socialize: ["Chatting with a customer who stayed", "Coffee with a neighbour"],
    relax: ["Gardening at home", "Rearranging the flat"],
    eat: ["Eating among the flowers", "Lunch break at the park"],
    sleep: ["Early to bed, early to rise", "Resting after the market run"]
  },
  Teacher: {
    work: ["Grading papers at home", "Preparing tomorrow's lesson", "Meeting with a parent", "In the classroom"],
    socialize: ["At a school event", "Dinner with a friend"],
    relax: ["Reading on the sofa", "An evening walk in the park"],
    eat: ["Lunch in the staffroom", "Dinner with family"],
    sleep: ["Sleeping after a long marking session", "Resting before an early start"]
  },
  Founder: {
    work: ["On a call with investors", "Reviewing metrics", "Writing a pitch deck", "In a long strategy session"],
    socialize: ["A quick networking event", "Dinner with a co-founder", "Coffee with a mentor"],
    relax: ["Briefly disconnecting", "A rare evening off"],
    eat: ["Eating between meetings", "Working lunch with the team"],
    sleep: ["Sleeping late after a long day", "Trying to wind down"]
  },
  Musician: {
    work: ["Rehearsing in the basement", "Recording a demo", "Busking in the square", "Writing lyrics"],
    socialize: ["Jamming with other musicians", "At a gig scouting venues", "Out after a show"],
    relax: ["Listening to records", "Wandering the city for inspiration"],
    eat: ["Eating cheap and fast", "Street food between sets"],
    sleep: ["Sleeping late", "Crashing after a late session"]
  },
  Nurse: {
    work: ["On shift at the ward", "Covering an extra shift", "Monitoring patients overnight", "In handover"],
    socialize: ["Unwinding with colleagues", "Texting friends between breaks"],
    relax: ["Watching something mindless", "A slow bath after a brutal shift"],
    eat: ["Eating quickly in the break room", "A proper meal at home for once"],
    sleep: ["Sleeping off a night shift", "Finally getting some rest"]
  },
  Engineer: {
    work: ["Debugging a critical system", "In a code review", "Writing documentation", "On a technical call"],
    socialize: ["At a team lunch", "After-work drinks with colleagues"],
    relax: ["Playing a game at home", "Taking a long shower after a focused day"],
    eat: ["Eating at the desk", "Lunch away from the screen"],
    sleep: ["Sleeping in to recharge", "Getting to bed at a reasonable hour"]
  },
  Designer: {
    work: ["Refining mockups", "In a design critique", "Working on a client brief", "Iterating on concepts"],
    socialize: ["At a creative meetup", "Coffee with a friend from studio"],
    relax: ["Browsing inspiration boards", "A long walk for new ideas"],
    eat: ["Eating somewhere aesthetically pleasing", "Quick lunch between reviews"],
    sleep: ["Sleeping after a long render", "Resting before a presentation"]
  },
  Developer: {
    work: ["Pushing a fix at midnight", "Deep in a pull request", "Debugging production", "Writing a feature no one asked for yet"],
    socialize: ["Talking shop at a meetup", "Co-working with a friend", "Explaining the bug over coffee"],
    relax: ["Gaming at home", "Reading documentation voluntarily", "Building a side project for fun"],
    eat: ["Eating at the desk", "Ordering in for the third time this week"],
    sleep: ["Finally closing the laptop", "Sleeping after one more commit"]
  },
  Doctor: {
    work: ["On rounds", "Reviewing charts", "In consultation", "Finishing notes after a long shift"],
    socialize: ["Dinner with a colleague", "Briefly at a gathering, checking the time"],
    relax: ["Watching something mindless", "A quiet walk after the hospital"],
    eat: ["A rushed meal between patients", "Eating properly for once"],
    sleep: ["Sleeping before an early shift", "Recovering from a hard week"]
  },
  Lawyer: {
    work: ["Reviewing contracts", "Preparing for court", "On a call with a client", "Writing a brief at 11pm"],
    socialize: ["Networking at a firm event", "Dinner with opposing counsel"],
    relax: ["Reading anything but case law", "A rare evening without work"],
    eat: ["Lunch billed to the client", "Eating quickly between filings"],
    sleep: ["Sleeping later than planned", "Resting before a hearing"]
  },
  Journalist: {
    work: ["Chasing a source", "Writing against a deadline", "Editing the final draft", "At a press briefing"],
    socialize: ["After-work drinks with the team", "Coffee with a contact"],
    relax: ["Reading old articles", "Doomscrolling ironically"],
    eat: ["Eating at the desk", "Grabbing something before the next story"],
    sleep: ["Sleeping after filing", "Catching up on rest between assignments"]
  },
  Writer: {
    work: ["Staring at a blank page", "Revising the third draft", "Finding the right word", "Finally writing something good"],
    socialize: ["At a reading event", "Coffee with another writer"],
    relax: ["Reading in a bookshop", "A long walk with nowhere to be"],
    eat: ["Eating while rereading yesterday's pages", "Cooking as a distraction from writing"],
    sleep: ["Sleeping after the chapter is done", "Resting between drafts"]
  },
  Photographer: {
    work: ["Shooting on location", "Editing in Lightroom", "On a client shoot", "Looking for the right light"],
    socialize: ["At a gallery opening", "Showing work to a friend"],
    relax: ["Wandering the city with a camera", "Looking at other people's photography"],
    eat: ["Eating near the shoot location", "A late lunch between edits"],
    sleep: ["Sleeping after the shoot wraps", "Resting before a dawn shoot"]
  },
  Artist: {
    work: ["In the studio for hours", "Stretching a new canvas", "Working on a commission", "Starting something with no plan"],
    socialize: ["At an opening", "In the studio with a collaborator", "Talking about ideas over wine"],
    relax: ["Wandering the city for texture", "Sketching in a café"],
    eat: ["Eating whatever's nearby", "A long lunch that becomes research"],
    sleep: ["Sleeping in after a late session", "Resting before the gallery deadline"]
  },
  DJ: {
    work: ["Setting up for the night", "In the booth at 2am", "Mixing in the bedroom studio", "Sending a demo to a club"],
    socialize: ["At the after-party", "Connecting with the crowd between tracks"],
    relax: ["Listening to new releases all afternoon", "Sleeping in — it's the job"],
    eat: ["Eating before the set", "Late-night food after close"],
    sleep: ["Sleeping at 5am", "Finally crashing after the weekend"]
  },
  Chef: {
    work: ["On the line during service", "Prepping mise en place", "Developing a new dish", "Closing the kitchen"],
    socialize: ["Drinking with the back-of-house crew", "Eating at a rival's restaurant"],
    relax: ["Cooking something simple at home", "Watching food documentaries"],
    eat: ["Eating staff meal before service", "A proper meal on the day off"],
    sleep: ["Sleeping in after a late close", "Resting before the lunch rush"]
  },
  Barista: {
    work: ["Opening the café at 6am", "On the machine during the rush", "Dialing in the espresso", "Cleaning before close"],
    socialize: ["Chatting with the regulars", "After-shift coffee with a coworker"],
    relax: ["Exploring a new café on the day off", "Reading in the corner after close"],
    eat: ["A croissant between customers", "A proper meal after the morning rush"],
    sleep: ["Sleeping early for the 5am alarm", "Resting after standing all day"]
  },
  Athlete: {
    work: ["In training at 6am", "Working with the coach", "Running the same drill again", "Reviewing game footage"],
    socialize: ["Post-training with the team", "A quiet dinner before a match"],
    relax: ["Recovering with ice and silence", "An easy day between competitions"],
    eat: ["Eating exactly what the plan says", "A cheat meal after a win"],
    sleep: ["Sleeping 9 hours like it's a workout", "Recovering after a hard session"]
  },
  Actor: {
    work: ["Rehearsing lines alone", "On set all day", "In an audition waiting room", "Running the scene again"],
    socialize: ["At an industry gathering", "Drinks with the cast after wrap"],
    relax: ["Watching old films", "A quiet day between productions"],
    eat: ["Catering on set", "A meal out when work is slow"],
    sleep: ["Sleeping off a night shoot", "Resting before the big scene"]
  },
  Influencer: {
    work: ["Filming content for tomorrow's post", "Editing a reel at midnight", "Replying to brand DMs", "At a gifting event"],
    socialize: ["Collabing with another creator", "Out somewhere worth photographing"],
    relax: ["Actually offline for once", "Scrolling other people's content"],
    eat: ["Eating somewhere aesthetic", "Grabbing something while content-planning"],
    sleep: ["Sleeping after the post goes live", "Resting after a content sprint"]
  },
  Entrepreneur: {
    work: ["Pitching a new idea", "Running the numbers again", "In a meeting that could have been an email", "Working on the weekend"],
    socialize: ["At a startup event", "Coffee with a potential partner"],
    relax: ["Taking a rare afternoon off", "Thinking in the bath"],
    eat: ["Eating while checking metrics", "Lunch with someone who might be useful"],
    sleep: ["Sleeping less than planned", "Crashing after a long day"]
  },
  Trader: {
    work: ["Watching the market open", "Executing a position", "Reading economic news at 5am", "In a tense call with a broker"],
    socialize: ["Drinks with colleagues from the floor", "Dinner with someone who knows something"],
    relax: ["Trying to disconnect from the screens", "A workout to burn off the stress"],
    eat: ["Eating quickly between trades", "A good meal when the market closes green"],
    sleep: ["Sleeping with one eye on Asia", "Resting during a quiet session"]
  },
  Student: {
    work: ["In the library until it closes", "Procrastinating productively", "Writing the essay that's due tomorrow", "Sitting through another lecture"],
    socialize: ["At a flat party", "Coffee with a classmate before the exam"],
    relax: ["Watching lectures at 1.5x speed", "A whole day doing nothing"],
    eat: ["Something cheap and fast", "Cooking for the first time this week"],
    sleep: ["Sleeping through the morning", "Napping at the library"]
  }
};
var FALLBACK_ACTION = {
  work: ["Focused on work", "At work", "Pushing through the day"],
  socialize: ["Spending time with others", "Catching up with someone", "Out with friends"],
  relax: ["Taking it easy", "Unwinding", "Slowing down"],
  eat: ["Having a meal", "Grabbing food", "Taking a lunch break"],
  sleep: ["Resting", "Sleeping", "Recovering"]
};
function pickFrom(arr, seed) {
  return arr[Math.abs(seed) % arr.length];
}
function describeNpcAction(role, action, nameSeed) {
  const roleMap = ROLE_ACTION[role];
  const options = roleMap?.[action] ?? FALLBACK_ACTION[action];
  return pickFrom(options, nameSeed);
}
function buildFeedLine(name, role, action, seed) {
  const desc = describeNpcAction(role, action, seed);
  return `${name} — ${desc.toLowerCase()}`;
}
function computeLastMajorEvent(npc, nameSeed) {
  if (npc.stress > 85) return "Barely holding it together";
  if (npc.money < 0) return "Can't make the numbers work";
  if (npc.needs.energy < 15) return "Running on empty";
  if (npc.needs.social < 15) return "Retreating from everyone";
  if (npc.mood === "content") return "Things are clicking";
  if (npc.mood === "hopeful") return "Something shifted this week";
  if (npc.missedOpportunities > 3) return "Letting too many things slip";
  if (npc.currentAction === "work") return "Losing track of time";
  if (npc.currentAction === "sleep") return "Breathing for once";
  return npc.lastMajorEvent;
}
function computeWorldMood(pressure) {
  if (pressure > 0.75) return "The city is stretched thin";
  if (pressure > 0.58) return "Tension runs just below the surface";
  if (pressure > 0.4) return "A typical day — nothing breaks, nothing gives";
  if (pressure > 0.22) return "The city has found its rhythm";
  return "A rare quiet has settled in";
}

// src/lib/simulation/world/worldProfiles.ts
function clamp01(value) {
  return Math.max(0, Math.min(1, value));
}
function computeWorldPressureProfile(world) {
  const pressure = clamp01(
    world.economicPressure * 0.36 + world.stressLevel * 0.28 + world.workCulture * 0.21 + world.paceOfLife * 0.15
  );
  const label = pressure >= 0.72 ? "high" : pressure >= 0.45 ? "moderate" : "low";
  return { pressure, label };
}

// src/lib/simulation/randomness.ts
function createSeededRng(seed) {
  let state = seed >>> 0;
  return {
    next: () => {
      state = state * 1664525 + 1013904223 >>> 0;
      return state / 4294967296;
    }
  };
}
function randomBetween(min, max, rng) {
  return min + (max - min) * rng.next();
}
function randomInt(min, max, rng) {
  return Math.floor(randomBetween(min, max + 1, rng));
}
function chance(probability, rng) {
  if (probability <= 0) return false;
  if (probability >= 1) return true;
  return rng.next() < probability;
}

// src/lib/simulation/balancing.ts
var STAT_MIN = 0;
var STAT_MAX = 100;
var INERTIA_BONUS = 6;
var SCORE_RANDOM_MIN = -5;
var SCORE_RANDOM_MAX = 5;
var NEED_DECAY_PER_TICK = {
  money: 0.2,
  energy: 1.1,
  social: 0.6,
  fun: 0.8
};
var ACTION_IMPACT = {
  sleep: { money: -0.1, energy: 26, social: -0.5, fun: 3, stress: -18 },
  work: { money: 12, energy: -14, social: -3, fun: -5, stress: 8 },
  eat: { money: -3, energy: 9, social: 1, fun: 4, stress: -5 },
  socialize: { money: -2, energy: -5, social: 20, fun: 12, stress: -10 },
  relax: { money: -1, energy: 7, social: 3, fun: 15, stress: -14 }
};
var STRESS_WEIGHTS = {
  lowMoney: 0.16,
  debt: 0.25,
  exhaustion: 0.2,
  missedOpportunity: 0.15,
  isolation: 0.14
};
var PHASE_ACTION_BONUS = {
  morning: { sleep: -8, work: 10, eat: 6, socialize: 0, relax: -3 },
  afternoon: { sleep: -4, work: 8, eat: 4, socialize: 2, relax: 1 },
  evening: { sleep: 3, work: -2, eat: 5, socialize: 8, relax: 7 },
  night: { sleep: 14, work: -8, eat: 2, socialize: 2, relax: 5 }
};
var UTILITY_WEIGHT_COEFFICIENTS = {
  sleep: {
    lowEnergy: 0.75,
    stress: 0.2,
    lowResilience: 0.05
  },
  work: {
    lowNeedMoney: 0.45,
    debtBonus: 20,
    workOpportunity: 0.8,
    ambition: 0.25,
    discipline: 0.25,
    stressPenalty: 0.15
  },
  eat: {
    lowEnergy: 0.25,
    lowFun: 0.1
  },
  socialize: {
    lowSocial: 0.65,
    socialOpportunity: 0.7,
    sociability: 0.3,
    relationship: 0.15,
    stressPenalty: 0.12
  },
  relax: {
    stress: 0.45,
    lowFun: 0.5,
    leisureOpportunity: 0.5,
    ambitionPenalty: 0.1
  }
};

// src/lib/simulation/needs.ts
function clampStat(value) {
  return Math.max(STAT_MIN, Math.min(STAT_MAX, value));
}
function clampNeeds(needs) {
  return {
    money: clampStat(needs.money),
    energy: clampStat(needs.energy),
    social: clampStat(needs.social),
    fun: clampStat(needs.fun)
  };
}
function decayNeeds(needs, ticks = 1) {
  return clampNeeds({
    money: needs.money - NEED_DECAY_PER_TICK.money * ticks,
    energy: needs.energy - NEED_DECAY_PER_TICK.energy * ticks,
    social: needs.social - NEED_DECAY_PER_TICK.social * ticks,
    fun: needs.fun - NEED_DECAY_PER_TICK.fun * ticks
  });
}
function applyActionNeedsImpact(needs, action) {
  const impact = ACTION_IMPACT[action];
  return clampNeeds({
    money: needs.money + impact.money,
    energy: needs.energy + impact.energy,
    social: needs.social + impact.social,
    fun: needs.fun + impact.fun
  });
}
function estimateMood(needs, stress) {
  const lowCore = Math.min(needs.energy, needs.social, needs.fun);
  if (stress > 75 || lowCore < 20) return "stressed";
  if (needs.energy > 70 && stress < 30) return "focused";
  if (needs.social < 30 && stress > 45) return "restless";
  if (needs.fun > 70 && stress < 50) return "content";
  if (stress < 25) return "calm";
  return "hopeful";
}

// src/lib/simulation/culture/regions.ts
var BASE_TRAITS = {
  japan: {
    ambition: 0.82,
    nightlife: 0.72,
    loneliness: 0.75,
    romance: 0.38,
    creativity: 0.7,
    wealthPressure: 0.68,
    socialOpenness: 0.35,
    pace: 0.88,
    workIntensity: 0.9,
    artisticEnergy: 0.74,
    survivalPressure: 0.45,
    luxuryLifestyle: 0.55,
    socialMobility: 0.45
  },
  korea: {
    ambition: 0.88,
    nightlife: 0.76,
    loneliness: 0.7,
    romance: 0.52,
    creativity: 0.78,
    wealthPressure: 0.8,
    socialOpenness: 0.5,
    pace: 0.85,
    workIntensity: 0.88,
    artisticEnergy: 0.8,
    survivalPressure: 0.55,
    luxuryLifestyle: 0.68,
    socialMobility: 0.55
  },
  china: {
    ambition: 0.86,
    nightlife: 0.58,
    loneliness: 0.55,
    romance: 0.42,
    creativity: 0.6,
    wealthPressure: 0.82,
    socialOpenness: 0.45,
    pace: 0.9,
    workIntensity: 0.86,
    artisticEnergy: 0.55,
    survivalPressure: 0.58,
    luxuryLifestyle: 0.7,
    socialMobility: 0.62
  },
  nordic: {
    ambition: 0.55,
    nightlife: 0.42,
    loneliness: 0.6,
    romance: 0.45,
    creativity: 0.65,
    wealthPressure: 0.28,
    socialOpenness: 0.4,
    pace: 0.45,
    workIntensity: 0.55,
    artisticEnergy: 0.62,
    survivalPressure: 0.18,
    luxuryLifestyle: 0.28,
    socialMobility: 0.72
  },
  germanic: {
    ambition: 0.68,
    nightlife: 0.55,
    loneliness: 0.48,
    romance: 0.4,
    creativity: 0.65,
    wealthPressure: 0.5,
    socialOpenness: 0.45,
    pace: 0.65,
    workIntensity: 0.72,
    artisticEnergy: 0.7,
    survivalPressure: 0.28,
    luxuryLifestyle: 0.45,
    socialMobility: 0.6
  },
  romance_europe: {
    ambition: 0.6,
    nightlife: 0.75,
    loneliness: 0.38,
    romance: 0.78,
    creativity: 0.72,
    wealthPressure: 0.45,
    socialOpenness: 0.75,
    pace: 0.62,
    workIntensity: 0.55,
    artisticEnergy: 0.82,
    survivalPressure: 0.35,
    luxuryLifestyle: 0.6,
    socialMobility: 0.5
  },
  eastern_europe: {
    ambition: 0.72,
    nightlife: 0.65,
    loneliness: 0.52,
    romance: 0.6,
    creativity: 0.62,
    wealthPressure: 0.65,
    socialOpenness: 0.62,
    pace: 0.68,
    workIntensity: 0.7,
    artisticEnergy: 0.58,
    survivalPressure: 0.58,
    luxuryLifestyle: 0.4,
    socialMobility: 0.52
  },
  slavic: {
    ambition: 0.65,
    nightlife: 0.58,
    loneliness: 0.62,
    romance: 0.55,
    creativity: 0.6,
    wealthPressure: 0.62,
    socialOpenness: 0.48,
    pace: 0.62,
    workIntensity: 0.68,
    artisticEnergy: 0.55,
    survivalPressure: 0.65,
    luxuryLifestyle: 0.38,
    socialMobility: 0.42
  },
  middle_east: {
    ambition: 0.72,
    nightlife: 0.45,
    loneliness: 0.4,
    romance: 0.5,
    creativity: 0.58,
    wealthPressure: 0.65,
    socialOpenness: 0.65,
    pace: 0.7,
    workIntensity: 0.72,
    artisticEnergy: 0.52,
    survivalPressure: 0.55,
    luxuryLifestyle: 0.52,
    socialMobility: 0.48
  },
  gulf: {
    ambition: 0.78,
    nightlife: 0.38,
    loneliness: 0.5,
    romance: 0.3,
    creativity: 0.4,
    wealthPressure: 0.72,
    socialOpenness: 0.48,
    pace: 0.75,
    workIntensity: 0.78,
    artisticEnergy: 0.3,
    survivalPressure: 0.35,
    luxuryLifestyle: 0.9,
    socialMobility: 0.55
  },
  south_asian: {
    ambition: 0.8,
    nightlife: 0.5,
    loneliness: 0.35,
    romance: 0.55,
    creativity: 0.68,
    wealthPressure: 0.75,
    socialOpenness: 0.72,
    pace: 0.78,
    workIntensity: 0.78,
    artisticEnergy: 0.65,
    survivalPressure: 0.72,
    luxuryLifestyle: 0.48,
    socialMobility: 0.55
  },
  africa: {
    ambition: 0.75,
    nightlife: 0.68,
    loneliness: 0.28,
    romance: 0.65,
    creativity: 0.72,
    wealthPressure: 0.72,
    socialOpenness: 0.85,
    pace: 0.72,
    workIntensity: 0.74,
    artisticEnergy: 0.78,
    survivalPressure: 0.78,
    luxuryLifestyle: 0.42,
    socialMobility: 0.52
  },
  latin_american: {
    ambition: 0.72,
    nightlife: 0.82,
    loneliness: 0.25,
    romance: 0.82,
    creativity: 0.75,
    wealthPressure: 0.65,
    socialOpenness: 0.88,
    pace: 0.72,
    workIntensity: 0.65,
    artisticEnergy: 0.8,
    survivalPressure: 0.62,
    luxuryLifestyle: 0.5,
    socialMobility: 0.48
  },
  north_american: {
    ambition: 0.78,
    nightlife: 0.62,
    loneliness: 0.55,
    romance: 0.55,
    creativity: 0.62,
    wealthPressure: 0.75,
    socialOpenness: 0.65,
    pace: 0.78,
    workIntensity: 0.8,
    artisticEnergy: 0.65,
    survivalPressure: 0.55,
    luxuryLifestyle: 0.65,
    socialMobility: 0.6
  },
  southeast_asian: {
    ambition: 0.78,
    nightlife: 0.72,
    loneliness: 0.3,
    romance: 0.62,
    creativity: 0.6,
    wealthPressure: 0.68,
    socialOpenness: 0.8,
    pace: 0.78,
    workIntensity: 0.78,
    artisticEnergy: 0.6,
    survivalPressure: 0.62,
    luxuryLifestyle: 0.55,
    socialMobility: 0.6
  },
  anglophone: {
    ambition: 0.65,
    nightlife: 0.68,
    loneliness: 0.55,
    romance: 0.52,
    creativity: 0.62,
    wealthPressure: 0.62,
    socialOpenness: 0.58,
    pace: 0.7,
    workIntensity: 0.68,
    artisticEnergy: 0.65,
    survivalPressure: 0.42,
    luxuryLifestyle: 0.52,
    socialMobility: 0.55
  }
};
var CITY_REGION = {
  "c-tokyo": "japan",
  "c-osaka": "japan",
  "c-kyoto": "japan",
  "c-sapporo": "japan",
  "c-fukuoka": "japan",
  "c-seoul": "korea",
  "c-busan": "korea",
  "c-pyongyang": "korea",
  "c-beijing": "china",
  "c-shanghai": "china",
  "c-guangzhou": "china",
  "c-hongkong": "china",
  "c-taipei": "china",
  "c-shenzhen": "china",
  "c-chengdu": "china",
  "c-wuhan": "china",
  "c-chongqing": "china",
  "c-xian": "china",
  "c-nanjing": "china",
  "c-tianjin": "china",
  "c-ulaanbaatar": "china",
  "c-stockholm": "nordic",
  "c-oslo": "nordic",
  "c-copenhagen": "nordic",
  "c-helsinki": "nordic",
  "c-reykjavik": "nordic",
  "c-berlin": "germanic",
  "c-hamburg": "germanic",
  "c-munich": "germanic",
  "c-vienna": "germanic",
  "c-zurich": "germanic",
  "c-amsterdam": "germanic",
  "c-brussels": "germanic",
  "c-prague": "germanic",
  "c-budapest": "germanic",
  "c-paris": "romance_europe",
  "c-rome": "romance_europe",
  "c-milan": "romance_europe",
  "c-madrid": "romance_europe",
  "c-barcelona": "romance_europe",
  "c-lisbon": "romance_europe",
  "c-porto": "romance_europe",
  "c-athens": "romance_europe",
  "c-valletta": "romance_europe",
  "c-nicosia": "romance_europe",
  "c-warsaw": "eastern_europe",
  "c-bucharest": "eastern_europe",
  "c-cluj": "eastern_europe",
  "c-iasi": "eastern_europe",
  "c-timisoara": "eastern_europe",
  "c-kyiv": "eastern_europe",
  "c-tallinn": "eastern_europe",
  "c-riga": "eastern_europe",
  "c-vilnius": "eastern_europe",
  "c-belgrade": "eastern_europe",
  "c-zagreb": "eastern_europe",
  "c-sofia": "eastern_europe",
  "c-chisinau": "eastern_europe",
  "c-tbilisi": "eastern_europe",
  "c-yerevan": "eastern_europe",
  "c-baku": "eastern_europe",
  "c-minsk": "slavic",
  "c-moscow": "slavic",
  "c-stpetersburg": "slavic",
  "c-istanbul": "middle_east",
  "c-ankara": "middle_east",
  "c-tehran": "middle_east",
  "c-baghdad": "middle_east",
  "c-beirut": "middle_east",
  "c-amman": "middle_east",
  "c-telaviv": "middle_east",
  "c-damascus": "middle_east",
  "c-kabul": "middle_east",
  "c-cairo": "middle_east",
  "c-casablanca": "middle_east",
  "c-algiers": "middle_east",
  "c-tunis": "middle_east",
  "c-tripoli": "middle_east",
  "c-rabat": "middle_east",
  "c-khartoum": "middle_east",
  "c-dubai": "gulf",
  "c-abudhabi": "gulf",
  "c-doha": "gulf",
  "c-riyadh": "gulf",
  "c-jeddah": "gulf",
  "c-muscat": "gulf",
  "c-kuwait": "gulf",
  "c-manama": "gulf",
  "c-mumbai": "south_asian",
  "c-delhi": "south_asian",
  "c-bangalore": "south_asian",
  "c-kolkata": "south_asian",
  "c-chennai": "south_asian",
  "c-pune": "south_asian",
  "c-hyderabad": "south_asian",
  "c-ahmedabad": "south_asian",
  "c-karachi": "south_asian",
  "c-lahore": "south_asian",
  "c-islamabad": "south_asian",
  "c-dhaka": "south_asian",
  "c-chittagong": "south_asian",
  "c-colombo": "south_asian",
  "c-kathmandu": "south_asian",
  "c-singapore": "southeast_asian",
  "c-bangkok": "southeast_asian",
  "c-hcmc": "southeast_asian",
  "c-jakarta": "southeast_asian",
  "c-manila": "southeast_asian",
  "c-kualalumpur": "southeast_asian",
  "c-yangon": "southeast_asian",
  "c-hanoi": "southeast_asian",
  "c-phnompenh": "southeast_asian",
  "c-surabaya": "southeast_asian",
  "c-cebu": "southeast_asian",
  "c-chiangmai": "southeast_asian",
  "c-danang": "southeast_asian",
  "c-vientiane": "southeast_asian",
  "c-bandarwon": "southeast_asian",
  "c-dili": "southeast_asian",
  "c-lagos": "africa",
  "c-nairobi": "africa",
  "c-accra": "africa",
  "c-addisababa": "africa",
  "c-dakar": "africa",
  "c-abuja": "africa",
  "c-capetown": "africa",
  "c-johannesburg": "africa",
  "c-kinshasa": "africa",
  "c-kampala": "africa",
  "c-dar": "africa",
  "c-lusaka": "africa",
  "c-harare": "africa",
  "c-maputo": "africa",
  "c-luanda": "africa",
  "c-abidjan": "africa",
  "c-douala": "africa",
  "c-bamako": "africa",
  "c-conakry": "africa",
  "c-freetown": "africa",
  "c-monrovia": "africa",
  "c-antananarivo": "africa",
  "c-kigali": "africa",
  "c-bujumbura": "africa",
  "c-saopaulo": "latin_american",
  "c-rio": "latin_american",
  "c-buenosaires": "latin_american",
  "c-bogota": "latin_american",
  "c-lima": "latin_american",
  "c-santiago": "latin_american",
  "c-caracas": "latin_american",
  "c-medellin": "latin_american",
  "c-cali": "latin_american",
  "c-quito": "latin_american",
  "c-montevideo": "latin_american",
  "c-asuncion": "latin_american",
  "c-lapaz": "latin_american",
  "c-brasilia": "latin_american",
  "c-recife": "latin_american",
  "c-fortaleza": "latin_american",
  "c-salvador": "latin_american",
  "c-curitiba": "latin_american",
  "c-manaus": "latin_american",
  "c-cordoba": "latin_american",
  "c-mexicocity": "latin_american",
  "c-guadalajara": "latin_american",
  "c-monterrey": "latin_american",
  "c-havana": "latin_american",
  "c-sanjuan": "latin_american",
  "c-panama": "latin_american",
  "c-sanjose-cr": "latin_american",
  "c-guayaquil": "latin_american",
  "c-portoalegre": "latin_american",
  "c-newyork": "north_american",
  "c-losangeles": "north_american",
  "c-chicago": "north_american",
  "c-houston": "north_american",
  "c-phoenix": "north_american",
  "c-philadelphia": "north_american",
  "c-sanantonio": "north_american",
  "c-sandiego": "north_american",
  "c-dallas": "north_american",
  "c-sanjose": "north_american",
  "c-austin": "north_american",
  "c-seattle": "north_american",
  "c-denver": "north_american",
  "c-boston": "north_american",
  "c-miami": "north_american",
  "c-lasvegas": "north_american",
  "c-portland": "north_american",
  "c-atlanta": "north_american",
  "c-toronto": "north_american",
  "c-vancouver": "north_american",
  "c-montreal": "north_american",
  "c-calgary": "north_american",
  "c-ottawa": "north_american",
  "c-edmonton": "north_american",
  "c-winnipeg": "north_american",
  "c-london": "anglophone",
  "c-dublin": "anglophone",
  "c-edinburgh": "anglophone",
  "c-manchester": "anglophone",
  "c-birmingham": "anglophone",
  "c-glasgow": "anglophone",
  "c-bristol": "anglophone",
  "c-cardiff": "anglophone",
  "c-sydney": "anglophone",
  "c-melbourne": "anglophone",
  "c-brisbane": "anglophone",
  "c-perth": "anglophone",
  "c-auckland": "anglophone",
  "c-wellington": "anglophone"
};
function regionFromCoords(lat, lng) {
  if (lat >= 30 && lat <= 46 && lng >= 129 && lng <= 146) return "japan";
  if (lat >= 33 && lat <= 39 && lng >= 124 && lng <= 130) return "korea";
  if (lat >= 18 && lat <= 55 && lng >= 73 && lng <= 135) return "china";
  if (lat >= 54 && lng >= -25 && lng <= 32) return "nordic";
  if (lat >= 49 && lat <= 60 && lng >= -11 && lng <= 2) return "anglophone";
  if (lat >= 45 && lat <= 56 && lng >= 2 && lng <= 20) return "germanic";
  if (lat >= 35 && lat <= 50 && lng >= -10 && lng <= 22) return "romance_europe";
  if (lat >= 44 && lat <= 56 && lng >= 20 && lng <= 42) return "eastern_europe";
  if (lat >= 50 && lng >= 28 && lng <= 180) return "slavic";
  if (lat >= 20 && lat <= 32 && lng >= 44 && lng <= 60) return "gulf";
  if (lat >= 15 && lat <= 43 && lng >= -6 && lng <= 65) return "middle_east";
  if (lat >= 5 && lat <= 35 && lng >= 60 && lng <= 92) return "south_asian";
  if (lat >= -10 && lat <= 28 && lng >= 92 && lng <= 130) return "southeast_asian";
  if (lat >= -35 && lat <= 18 && lng >= -20 && lng <= 52) return "africa";
  if (lat >= -56 && lat <= 25 && lng >= -82 && lng <= -34) return "latin_american";
  if (lat >= 24 && lat <= 72 && lng >= -170 && lng <= -52) return "north_american";
  if (lat <= -10 && lng >= 110) return "anglophone";
  return "anglophone";
}
function getCultureRegion(cityId, lat = 0, lng = 0) {
  return CITY_REGION[cityId] ?? regionFromCoords(lat, lng);
}
function seedChannel(base, offset) {
  return (base * (offset | 1) >>> 0) / 4294967295;
}
function deriveTilt(seed) {
  const v = seedChannel(seed, 173);
  if (v < 0.11) return "burnout";
  if (v < 0.22) return "recession";
  if (v < 0.32) return "isolation";
  if (v < 0.48) return "renaissance";
  if (v < 0.65) return "boom";
  return "default";
}
var TILT_DELTA = {
  default: {},
  boom: { ambition: 0.12, socialOpenness: 0.1, pace: 0.08, luxuryLifestyle: 0.15, survivalPressure: -0.14 },
  burnout: { workIntensity: 0.14, loneliness: 0.2, survivalPressure: 0.14, pace: 0.1, socialOpenness: -0.14, romance: -0.08 },
  recession: { survivalPressure: 0.22, wealthPressure: 0.16, loneliness: 0.12, luxuryLifestyle: -0.2, ambition: 0.08 },
  renaissance: { creativity: 0.18, artisticEnergy: 0.2, romance: 0.1, nightlife: 0.1, loneliness: -0.1 },
  isolation: { loneliness: 0.24, socialOpenness: -0.2, pace: -0.08, creativity: 0.08, survivalPressure: 0.08 }
};
function applyTilt(base, tilt) {
  const d = TILT_DELTA[tilt];
  const clamp = (v) => Math.min(1, Math.max(0, v));
  return {
    ambition: clamp(base.ambition + (d.ambition ?? 0)),
    nightlife: clamp(base.nightlife + (d.nightlife ?? 0)),
    loneliness: clamp(base.loneliness + (d.loneliness ?? 0)),
    romance: clamp(base.romance + (d.romance ?? 0)),
    creativity: clamp(base.creativity + (d.creativity ?? 0)),
    wealthPressure: clamp(base.wealthPressure + (d.wealthPressure ?? 0)),
    socialOpenness: clamp(base.socialOpenness + (d.socialOpenness ?? 0)),
    pace: clamp(base.pace + (d.pace ?? 0)),
    workIntensity: clamp(base.workIntensity + (d.workIntensity ?? 0)),
    artisticEnergy: clamp(base.artisticEnergy + (d.artisticEnergy ?? 0)),
    survivalPressure: clamp(base.survivalPressure + (d.survivalPressure ?? 0)),
    luxuryLifestyle: clamp(base.luxuryLifestyle + (d.luxuryLifestyle ?? 0)),
    socialMobility: clamp(base.socialMobility + (d.socialMobility ?? 0))
  };
}
var CITY_TRAIT_DELTA = {
  "c-bucharest": {
    ambition: 0.1,
    nightlife: 0.12,
    wealthPressure: 0.08,
    pace: 0.1,
    survivalPressure: 0.07,
    socialMobility: 0.05
  },
  "c-cluj": {
    creativity: 0.15,
    artisticEnergy: 0.14,
    socialMobility: 0.15,
    socialOpenness: 0.08,
    survivalPressure: -0.1,
    wealthPressure: -0.08
  },
  "c-iasi": {
    artisticEnergy: 0.1,
    creativity: 0.08,
    nightlife: 0.06,
    pace: -0.1,
    survivalPressure: 0.1,
    wealthPressure: 0.08,
    socialMobility: -0.05
  },
  "c-timisoara": {
    socialOpenness: 0.14,
    romance: 0.1,
    artisticEnergy: 0.12,
    loneliness: -0.08,
    survivalPressure: -0.08,
    pace: -0.05
  }
};
function applyCityDelta(traits, cityId) {
  const d = CITY_TRAIT_DELTA[cityId];
  if (!d) return traits;
  const clamp = (v) => Math.min(1, Math.max(0, v));
  return {
    ambition: clamp(traits.ambition + (d.ambition ?? 0)),
    nightlife: clamp(traits.nightlife + (d.nightlife ?? 0)),
    loneliness: clamp(traits.loneliness + (d.loneliness ?? 0)),
    romance: clamp(traits.romance + (d.romance ?? 0)),
    creativity: clamp(traits.creativity + (d.creativity ?? 0)),
    wealthPressure: clamp(traits.wealthPressure + (d.wealthPressure ?? 0)),
    socialOpenness: clamp(traits.socialOpenness + (d.socialOpenness ?? 0)),
    pace: clamp(traits.pace + (d.pace ?? 0)),
    workIntensity: clamp(traits.workIntensity + (d.workIntensity ?? 0)),
    artisticEnergy: clamp(traits.artisticEnergy + (d.artisticEnergy ?? 0)),
    survivalPressure: clamp(traits.survivalPressure + (d.survivalPressure ?? 0)),
    luxuryLifestyle: clamp(traits.luxuryLifestyle + (d.luxuryLifestyle ?? 0)),
    socialMobility: clamp(traits.socialMobility + (d.socialMobility ?? 0))
  };
}
function deriveCulture(world) {
  const region = getCultureRegion(world.regionId, world.lat, world.lng);
  const tilt = deriveTilt(world.seed);
  const afterTilt = applyTilt(BASE_TRAITS[region], tilt);
  const traits = applyCityDelta(afterTilt, world.regionId);
  return { region, tilt, traits };
}

// src/lib/simulation/culture/names.ts
var POOLS = {
  japan: {
    first: [
      "Hana",
      "Yuki",
      "Akira",
      "Sora",
      "Kenji",
      "Mio",
      "Takeshi",
      "Nana",
      "Ren",
      "Ayaka",
      "Shin",
      "Kana",
      "Daiki",
      "Misaki",
      "Haruto",
      "Yuna",
      "Riku",
      "Asahi",
      "Emiko",
      "Naoki"
    ],
    last: [
      "Tanaka",
      "Sato",
      "Suzuki",
      "Ito",
      "Nakamura",
      "Kobayashi",
      "Kato",
      "Yamamoto",
      "Watanabe",
      "Abe",
      "Okamoto",
      "Nakai",
      "Fujita",
      "Kimura",
      "Hayashi"
    ]
  },
  korea: {
    first: [
      "Jisu",
      "Minjun",
      "Sooyeon",
      "Hyunjin",
      "Yuna",
      "Taewon",
      "Seol",
      "Junho",
      "Hayeon",
      "Jiyeon",
      "Minseok",
      "Areum",
      "Jihoon",
      "Dayeon",
      "Soyeon",
      "Yeonwoo",
      "Jaehyun",
      "Donghyun",
      "Minji",
      "Taehun"
    ],
    last: [
      "Kim",
      "Lee",
      "Park",
      "Choi",
      "Jung",
      "Han",
      "Lim",
      "Oh",
      "Seo",
      "Yoon",
      "Shin",
      "Kwon",
      "Hong",
      "Jang",
      "Cho"
    ]
  },
  china: {
    first: [
      "Wei",
      "Jia",
      "Min",
      "Feng",
      "Qian",
      "Xin",
      "Lei",
      "Yan",
      "Hao",
      "Chen",
      "Ling",
      "Kai",
      "Mei",
      "Jun",
      "Xiao",
      "Yue",
      "Zhen",
      "Hong",
      "Peng",
      "Yu"
    ],
    last: [
      "Wang",
      "Li",
      "Zhang",
      "Liu",
      "Chen",
      "Yang",
      "Huang",
      "Zhao",
      "Wu",
      "Zhou",
      "Sun",
      "Xu",
      "Zhu",
      "Lin",
      "Ma"
    ]
  },
  nordic: {
    first: [
      "Astrid",
      "Erik",
      "Maja",
      "Lars",
      "Sigrid",
      "Björn",
      "Freya",
      "Mattias",
      "Ingrid",
      "Nils",
      "Elsa",
      "Sven",
      "Karin",
      "Tuuli",
      "Magnus",
      "Ida",
      "Oskar",
      "Frida",
      "Anders",
      "Lilja"
    ],
    last: [
      "Andersen",
      "Berg",
      "Carlsson",
      "Dahl",
      "Eriksen",
      "Lindberg",
      "Nielsen",
      "Svensson",
      "Johansson",
      "Hansen",
      "Larsen",
      "Pedersen",
      "Holm",
      "Strand",
      "Lund"
    ]
  },
  germanic: {
    first: [
      "Klaus",
      "Lena",
      "Friedrich",
      "Sophie",
      "Hans",
      "Anna",
      "Tobias",
      "Maria",
      "Felix",
      "Julia",
      "Stefan",
      "Katharina",
      "Emma",
      "Markus",
      "Sarah",
      "Benedikt",
      "Laura",
      "Fabian",
      "Clara",
      "Lukas"
    ],
    last: [
      "Müller",
      "Schneider",
      "Fischer",
      "Weber",
      "Bauer",
      "Hoffmann",
      "Koch",
      "Richter",
      "Wagner",
      "Becker",
      "Schulz",
      "Meyer",
      "Lehmann",
      "König",
      "Zimmermann"
    ]
  },
  french: {
    first: [
      "Camille",
      "Hugo",
      "Léa",
      "Antoine",
      "Chloé",
      "Pierre",
      "Inès",
      "Louis",
      "Manon",
      "Julien",
      "Emma",
      "Nicolas",
      "Sarah",
      "Baptiste",
      "Alice",
      "Théo",
      "Lucie",
      "Maxime",
      "Zoé",
      "Clément"
    ],
    last: [
      "Dubois",
      "Martin",
      "Bernard",
      "Leroy",
      "Moreau",
      "Simon",
      "Laurent",
      "Lefebvre",
      "Roux",
      "David",
      "Bertrand",
      "Thomas",
      "Robert",
      "Richard",
      "Petit"
    ]
  },
  italian: {
    first: [
      "Marco",
      "Sofia",
      "Luca",
      "Elena",
      "Alessandro",
      "Giulia",
      "Lorenzo",
      "Chiara",
      "Matteo",
      "Francesca",
      "Andrea",
      "Valentina",
      "Federico",
      "Aurora",
      "Simone",
      "Beatrice",
      "Davide",
      "Sara",
      "Riccardo",
      "Elisa"
    ],
    last: [
      "Rossi",
      "Ferrari",
      "Russo",
      "Bianchi",
      "Esposito",
      "Romano",
      "Colombo",
      "Ricci",
      "Marino",
      "Greco",
      "Bruno",
      "Gallo",
      "Conti",
      "De Luca",
      "Costa"
    ]
  },
  // Same layout as iberian (20 first names alternating m/f, 15 surnames).
  portuguese: {
    first: [
      "João",
      "Beatriz",
      "Tiago",
      "Inês",
      "Rui",
      "Mariana",
      "Pedro",
      "Ana",
      "Diogo",
      "Catarina",
      "Miguel",
      "Joana",
      "André",
      "Rita",
      "Gonçalo",
      "Sofia",
      "Nuno",
      "Carolina",
      "Rodrigo",
      "Leonor"
    ],
    last: [
      "Silva",
      "Santos",
      "Ferreira",
      "Pereira",
      "Oliveira",
      "Costa",
      "Rodrigues",
      "Martins",
      "Sousa",
      "Fernandes",
      "Gonçalves",
      "Gomes",
      "Lopes",
      "Marques",
      "Almeida"
    ]
  },
  // Surnames that do not change with gender (no -ski/-ska pairs).
  polish: {
    first: [
      "Piotr",
      "Katarzyna",
      "Tomasz",
      "Agnieszka",
      "Michał",
      "Magdalena",
      "Paweł",
      "Joanna",
      "Krzysztof",
      "Anna",
      "Jakub",
      "Aleksandra",
      "Marcin",
      "Monika",
      "Łukasz",
      "Zofia",
      "Kamil",
      "Natalia",
      "Bartosz",
      "Julia"
    ],
    last: [
      "Nowak",
      "Wójcik",
      "Kowalczyk",
      "Woźniak",
      "Mazur",
      "Krawczyk",
      "Kaczmarek",
      "Zając",
      "Król",
      "Wieczorek",
      "Wróbel",
      "Pawlak",
      "Walczak",
      "Stępień",
      "Dudek"
    ]
  },
  iberian: {
    first: [
      "Carlos",
      "Lucía",
      "Miguel",
      "Ana",
      "Alejandro",
      "Carmen",
      "Pablo",
      "María",
      "Javier",
      "Elena",
      "David",
      "Isabel",
      "Sergio",
      "Alba",
      "Daniel",
      "Sofía",
      "Adrián",
      "Laura",
      "Jorge",
      "Marta"
    ],
    last: [
      "García",
      "Martínez",
      "López",
      "Sánchez",
      "González",
      "Rodríguez",
      "Fernández",
      "Torres",
      "Ramírez",
      "Flores",
      "Díaz",
      "Reyes",
      "Morales",
      "Cruz",
      "Silva"
    ]
  },
  eastern_europe: {
    first: [
      "Aleksei",
      "Katerina",
      "Dmitri",
      "Natalya",
      "Pavel",
      "Anya",
      "Mikhail",
      "Olga",
      "Vasyl",
      "Iryna",
      "Radovan",
      "Milena",
      "Bogdan",
      "Zuzanna",
      "Tomáš",
      "Klára",
      "Andrzej",
      "Monika",
      "Vlad",
      "Elena"
    ],
    last: [
      "Nowak",
      "Kovač",
      "Popescu",
      "Ivanov",
      "Horváth",
      "Novák",
      "Petrović",
      "Kovalenko",
      "Kowalski",
      "Szabó",
      "Müller",
      "Bogdanov",
      "Ionescu",
      "Popa",
      "Stoian"
    ]
  },
  slavic: {
    first: [
      "Aleksei",
      "Natasha",
      "Dmitri",
      "Olga",
      "Mikhail",
      "Irina",
      "Pavel",
      "Tatiana",
      "Sergei",
      "Yelena",
      "Andrei",
      "Anastasia",
      "Nikolai",
      "Katya",
      "Vladimir",
      "Lara",
      "Igor",
      "Sonya",
      "Maxim",
      "Dasha"
    ],
    last: [
      "Ivanov",
      "Smirnov",
      "Kuznetsov",
      "Popov",
      "Sokolov",
      "Lebedev",
      "Kozlov",
      "Novikov",
      "Morozov",
      "Petrov",
      "Volkov",
      "Soloviev",
      "Vasiliev",
      "Fedorov",
      "Orlov"
    ]
  },
  middle_east: {
    first: [
      "Omar",
      "Layla",
      "Ahmad",
      "Fatima",
      "Khalid",
      "Sara",
      "Yusuf",
      "Noor",
      "Hassan",
      "Mariam",
      "Tariq",
      "Hana",
      "Karim",
      "Rania",
      "Ziad",
      "Yasmine",
      "Faisal",
      "Dina",
      "Bilal",
      "Leila"
    ],
    last: [
      "Al-Hassan",
      "Khalil",
      "Rahman",
      "Al-Rashid",
      "Mansour",
      "Al-Sayed",
      "Ibrahim",
      "Nasser",
      "Al-Amin",
      "Qasem",
      "Saleh",
      "Al-Farsi",
      "Hamdan",
      "Yousef",
      "Al-Jabri"
    ]
  },
  gulf: {
    first: [
      "Mohammed",
      "Fatima",
      "Abdullah",
      "Aisha",
      "Sultan",
      "Maryam",
      "Khalid",
      "Noura",
      "Ahmad",
      "Hessa",
      "Saif",
      "Reem",
      "Rashid",
      "Shamma",
      "Hamdan",
      "Maitha",
      "Faisal",
      "Latifa",
      "Mansoor",
      "Shamsa"
    ],
    last: [
      "Al-Maktoum",
      "Al-Saud",
      "Al-Thani",
      "Al-Nahyan",
      "Al-Sabah",
      "Al-Farsi",
      "Al-Rashidi",
      "Al-Dosari",
      "Al-Harbi",
      "Al-Otaibi",
      "Al-Qahtani",
      "Al-Shammari",
      "Al-Ghamdi",
      "Al-Mutairi",
      "Al-Zahrani"
    ]
  },
  south_asian: {
    first: [
      "Priya",
      "Arjun",
      "Aisha",
      "Rahul",
      "Meera",
      "Kabir",
      "Nisha",
      "Rohan",
      "Divya",
      "Vikram",
      "Ananya",
      "Kunal",
      "Pooja",
      "Rajan",
      "Shreya",
      "Aditya",
      "Kavya",
      "Mihir",
      "Zara",
      "Farhan"
    ],
    last: [
      "Sharma",
      "Patel",
      "Singh",
      "Kumar",
      "Gupta",
      "Verma",
      "Reddy",
      "Rao",
      "Mehta",
      "Bose",
      "Khan",
      "Iyer",
      "Nair",
      "Pillai",
      "Acharya"
    ]
  },
  africa: {
    first: [
      "Kofi",
      "Amara",
      "Kwame",
      "Fatou",
      "Emeka",
      "Adaeze",
      "Seun",
      "Ngozi",
      "Jabari",
      "Amani",
      "Chidi",
      "Zainab",
      "Abebe",
      "Thandie",
      "Wanjiru",
      "Osei",
      "Zawadi",
      "Taiwo",
      "Kehinde",
      "Ife"
    ],
    last: [
      "Okonkwo",
      "Mensah",
      "Diallo",
      "Okafor",
      "Ndlovu",
      "Abara",
      "Kamara",
      "Mwangi",
      "Dlamini",
      "Asante",
      "Nwosu",
      "Boateng",
      "Traore",
      "Eze",
      "Adeyemi"
    ]
  },
  latin_american: {
    first: [
      "Santiago",
      "Valentina",
      "Mateo",
      "Camila",
      "Diego",
      "Isabella",
      "Sebastián",
      "Sofía",
      "Emilio",
      "Gabriela",
      "Andrés",
      "Catalina",
      "Nicolás",
      "Verónica",
      "Rodrigo",
      "Fernanda",
      "Tomás",
      "Mariana",
      "Javier",
      "Daniela"
    ],
    last: [
      "García",
      "Rodríguez",
      "Martínez",
      "López",
      "González",
      "Hernández",
      "Pérez",
      "Sánchez",
      "Ramirez",
      "Torres",
      "Flores",
      "Rivera",
      "Cruz",
      "Morales",
      "Reyes"
    ]
  },
  north_american: {
    first: [
      "Jordan",
      "Taylor",
      "Marcus",
      "Ashley",
      "Tyler",
      "Melissa",
      "Brandon",
      "Kayla",
      "Derek",
      "Amanda",
      "Ryan",
      "Jessica",
      "Kevin",
      "Lauren",
      "Jason",
      "Rachel",
      "Sean",
      "Brittany",
      "Kyle",
      "Amber"
    ],
    last: [
      "Johnson",
      "Williams",
      "Brown",
      "Davis",
      "Miller",
      "Wilson",
      "Moore",
      "Taylor",
      "Anderson",
      "Thomas",
      "Jackson",
      "White",
      "Harris",
      "Martin",
      "Thompson"
    ]
  },
  southeast_asian: {
    first: [
      "Arif",
      "Sari",
      "Bintang",
      "Thanh",
      "Mai",
      "Budi",
      "Rina",
      "Nuan",
      "Kanya",
      "Putri",
      "Anh",
      "Dewi",
      "Reza",
      "Nurul",
      "Pham",
      "Chanda",
      "Wira",
      "Linh",
      "Suporn",
      "Yanti"
    ],
    last: [
      "Nguyen",
      "Tan",
      "Lim",
      "Santoso",
      "Reyes",
      "Pham",
      "Kaur",
      "Cruz",
      "Bui",
      "Ho",
      "Tran",
      "Suksawat",
      "Wijaya",
      "Dela Cruz",
      "Santos"
    ]
  },
  anglophone: {
    first: [
      "James",
      "Emma",
      "Oliver",
      "Charlotte",
      "William",
      "Sophia",
      "Ethan",
      "Ava",
      "Benjamin",
      "Isabella",
      "Lucas",
      "Mia",
      "Henry",
      "Amelia",
      "Alexander",
      "Harper",
      "Daniel",
      "Evelyn",
      "Matthew",
      "Grace"
    ],
    last: [
      "Smith",
      "Jones",
      "Williams",
      "Brown",
      "Taylor",
      "Davies",
      "Evans",
      "Wilson",
      "Thomas",
      "Roberts",
      "Johnson",
      "Walker",
      "Wright",
      "Thompson",
      "Robinson"
    ]
  },
  romanian: {
    first: [
      "Ana",
      "Andrei",
      "Maria",
      "Alexandru",
      "Elena",
      "Mihai",
      "Ioana",
      "Cristian",
      "Cristina",
      "Ionuț",
      "Roxana",
      "Bogdan",
      "Andreea",
      "Radu",
      "Alina",
      "Vlad",
      "Mădălina",
      "Florin",
      "Diana",
      "Marius"
    ],
    last: [
      "Popescu",
      "Ionescu",
      "Popa",
      "Matei",
      "Stoica",
      "Dumitru",
      "Florescu",
      "Rusu",
      "Niculescu",
      "Munteanu",
      "Dima",
      "Rotaru",
      "Tudor",
      "Ciobanu",
      "Preda"
    ]
  }
};
var REGION_POOL = {
  japan: "japan",
  korea: "korea",
  china: "china",
  nordic: "nordic",
  germanic: "germanic",
  romance_europe: "french",
  eastern_europe: "eastern_europe",
  slavic: "slavic",
  middle_east: "middle_east",
  gulf: "gulf",
  south_asian: "south_asian",
  africa: "africa",
  latin_american: "latin_american",
  north_american: "north_american",
  southeast_asian: "southeast_asian",
  anglophone: "anglophone"
};
var CITY_POOL_OVERRIDE = {
  "c-paris": "french",
  "c-rome": "italian",
  "c-milan": "italian",
  "c-madrid": "iberian",
  "c-barcelona": "iberian",
  "c-berlin": "germanic",
  "c-hamburg": "germanic",
  "c-munich": "germanic",
  "c-vienna": "germanic",
  "c-zurich": "germanic",
  "c-amsterdam": "germanic",
  "c-bucharest": "romanian",
  "c-cluj": "romanian",
  "c-iasi": "romanian",
  "c-timisoara": "romanian"
};
var COUNTRY_POOL = {
  "Portugal": "portuguese",
  "Brazil": "portuguese",
  "Angola": "portuguese",
  "Mozambique": "portuguese",
  "Cape Verde": "portuguese",
  "Guinea-Bissau": "portuguese",
  "São Tomé & P.": "portuguese",
  "Spain": "iberian",
  "Andorra": "iberian",
  "Mexico": "latin_american",
  "Guatemala": "latin_american",
  "Honduras": "latin_american",
  "El Salvador": "latin_american",
  "Nicaragua": "latin_american",
  "Costa Rica": "latin_american",
  "Panama": "latin_american",
  "Cuba": "latin_american",
  "Dom. Republic": "latin_american",
  "Puerto Rico": "latin_american",
  "Argentina": "latin_american",
  "Bolivia": "latin_american",
  "Chile": "latin_american",
  "Colombia": "latin_american",
  "Ecuador": "latin_american",
  "Paraguay": "latin_american",
  "Peru": "latin_american",
  "Uruguay": "latin_american",
  "Venezuela": "latin_american",
  "France": "french",
  "Monaco": "french",
  "Haiti": "french",
  "French Guiana": "french",
  "French Polynesia": "french",
  "New Caledonia": "french",
  "Italy": "italian",
  "Germany": "germanic",
  "Austria": "germanic",
  "Switzerland": "germanic",
  "Netherlands": "germanic",
  "Romania": "romanian",
  "Moldova": "romanian",
  "Poland": "polish",
  "Russia": "slavic",
  "Belarus": "slavic",
  "Denmark": "nordic",
  "Finland": "nordic",
  "Iceland": "nordic",
  "Norway": "nordic",
  "Norway (Svalbard)": "nordic",
  "Sweden": "nordic",
  "United Kingdom": "anglophone",
  "Ireland": "anglophone",
  "Australia": "anglophone",
  "New Zealand": "anglophone",
  "Jamaica": "anglophone",
  "Barbados": "anglophone",
  "Trinidad": "anglophone",
  "Guyana": "anglophone",
  "Bahamas": "anglophone",
  "USA": "north_american",
  "USA (Alaska)": "north_american",
  "USA (Hawaii)": "north_american",
  "Canada": "north_american",
  "Japan": "japan",
  "China": "china",
  "Taiwan": "china",
  "South Korea": "korea",
  "North Korea": "korea",
  "Morocco": "middle_east",
  "Algeria": "middle_east",
  "Tunisia": "middle_east",
  "Mauritania": "middle_east",
  "Uzbekistan": "middle_east",
  "Tajikistan": "middle_east",
  "Turkmenistan": "middle_east"
};
function seededShuffle(arr, seed) {
  const out = [...arr];
  let s = seed >>> 0;
  for (let i = out.length - 1; i > 0; i--) {
    s = s * 1664525 + 1013904223 >>> 0;
    const j = s % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
function pickNames(region, cityId, worldSeed, count) {
  const country = getCityById(cityId)?.country;
  const poolKey = CITY_POOL_OVERRIDE[cityId] ?? (country !== void 0 ? COUNTRY_POOL[country] : void 0) ?? REGION_POOL[region];
  const pool = POOLS[poolKey] ?? POOLS.anglophone;
  const firsts = seededShuffle(pool.first, worldSeed ^ 3735928559).slice(0, count);
  const lasts = seededShuffle(pool.last, worldSeed ^ 3237998081).slice(0, count);
  return firsts.map((first, i) => {
    const last = lasts[i % lasts.length];
    return {
      name: `${first} ${last}`,
      initials: `${first[0]}${last[0]}`
    };
  });
}

// src/lib/simulation/culture/roles.ts
var ALL_ROLES = [
  "Developer",
  "Designer",
  "Architect",
  "Engineer",
  "Researcher",
  "Teacher",
  "Doctor",
  "Nurse",
  "Lawyer",
  "Journalist",
  "Writer",
  "Photographer",
  "Artist",
  "Musician",
  "DJ",
  "Chef",
  "Bartender",
  "Barista",
  "Florist",
  "Athlete",
  "Actor",
  "Influencer",
  "Entrepreneur",
  "Founder",
  "Trader",
  "Student"
];
var REGION_WEIGHTS = {
  japan: {
    Developer: 12,
    Engineer: 11,
    Researcher: 10,
    Designer: 9,
    Architect: 7,
    Teacher: 7,
    Musician: 6,
    Artist: 6,
    Journalist: 5,
    Nurse: 5,
    Chef: 5,
    Entrepreneur: 4,
    Writer: 4,
    Doctor: 4,
    Bartender: 3
  },
  korea: {
    Developer: 13,
    Designer: 11,
    Influencer: 10,
    Researcher: 9,
    Engineer: 8,
    Artist: 8,
    Journalist: 6,
    Doctor: 5,
    Teacher: 5,
    Entrepreneur: 5,
    Musician: 5,
    Photographer: 5,
    Actor: 4,
    Lawyer: 3,
    Barista: 3
  },
  china: {
    Developer: 14,
    Engineer: 12,
    Entrepreneur: 11,
    Trader: 10,
    Researcher: 9,
    Architect: 7,
    Designer: 6,
    Teacher: 6,
    Doctor: 5,
    Lawyer: 4,
    Journalist: 4,
    Founder: 4,
    Chef: 3,
    Nurse: 3,
    Musician: 2
  },
  nordic: {
    Researcher: 11,
    Developer: 10,
    Designer: 9,
    Teacher: 9,
    Journalist: 8,
    Writer: 7,
    Engineer: 7,
    Artist: 6,
    Doctor: 6,
    Nurse: 6,
    Architect: 5,
    Photographer: 4,
    Bartender: 3,
    Musician: 3,
    Florist: 3
  },
  germanic: {
    Engineer: 12,
    Developer: 11,
    Researcher: 10,
    Architect: 9,
    Designer: 8,
    Teacher: 7,
    Doctor: 6,
    Journalist: 5,
    Lawyer: 5,
    Artist: 5,
    Bartender: 4,
    Chef: 4,
    Musician: 4,
    Writer: 3,
    Nurse: 3
  },
  romance_europe: {
    Artist: 12,
    Designer: 11,
    Chef: 11,
    Architect: 9,
    Writer: 9,
    Journalist: 8,
    Musician: 7,
    Photographer: 7,
    Teacher: 6,
    Bartender: 6,
    Actor: 5,
    Researcher: 4,
    Developer: 4,
    Florist: 4,
    Lawyer: 3
  },
  eastern_europe: {
    Developer: 13,
    Engineer: 11,
    Researcher: 8,
    Artist: 7,
    Teacher: 7,
    Doctor: 6,
    Journalist: 6,
    Musician: 5,
    Entrepreneur: 5,
    Lawyer: 5,
    Designer: 5,
    Writer: 4,
    Bartender: 4,
    Nurse: 3,
    Trader: 3
  },
  slavic: {
    Engineer: 12,
    Developer: 10,
    Researcher: 9,
    Doctor: 7,
    Teacher: 7,
    Artist: 6,
    Journalist: 6,
    Lawyer: 5,
    Musician: 5,
    Architect: 5,
    Writer: 5,
    Nurse: 4,
    Trader: 4,
    Bartender: 3,
    Entrepreneur: 3
  },
  middle_east: {
    Engineer: 11,
    Developer: 10,
    Entrepreneur: 9,
    Trader: 9,
    Architect: 8,
    Doctor: 7,
    Teacher: 7,
    Journalist: 6,
    Researcher: 6,
    Lawyer: 5,
    Designer: 4,
    Chef: 4,
    Artist: 3,
    Nurse: 3,
    Writer: 3
  },
  gulf: {
    Architect: 12,
    Engineer: 11,
    Developer: 10,
    Trader: 10,
    Lawyer: 8,
    Entrepreneur: 8,
    Doctor: 7,
    Designer: 6,
    Researcher: 5,
    Journalist: 4,
    Chef: 4,
    Founder: 3,
    Teacher: 3,
    Bartender: 2,
    Artist: 2
  },
  south_asian: {
    Developer: 15,
    Engineer: 13,
    Doctor: 10,
    Researcher: 9,
    Teacher: 8,
    Entrepreneur: 7,
    Designer: 6,
    Journalist: 5,
    Lawyer: 5,
    Nurse: 4,
    Chef: 4,
    Artist: 4,
    Writer: 3,
    Trader: 3,
    Architect: 3
  },
  africa: {
    Entrepreneur: 13,
    Developer: 9,
    Teacher: 9,
    Trader: 9,
    Artist: 8,
    Musician: 8,
    Journalist: 7,
    Engineer: 6,
    Doctor: 5,
    Nurse: 5,
    Bartender: 4,
    Chef: 4,
    Lawyer: 3,
    Photographer: 3,
    Designer: 3
  },
  latin_american: {
    Artist: 11,
    Entrepreneur: 10,
    Musician: 10,
    Journalist: 8,
    Developer: 7,
    Chef: 7,
    Teacher: 7,
    Designer: 6,
    Actor: 6,
    Bartender: 5,
    Lawyer: 5,
    Engineer: 4,
    Doctor: 4,
    Photographer: 4,
    Writer: 4
  },
  north_american: {
    Developer: 12,
    Entrepreneur: 11,
    Founder: 10,
    Designer: 9,
    Journalist: 8,
    Writer: 7,
    Lawyer: 7,
    Engineer: 6,
    Doctor: 6,
    Influencer: 5,
    Actor: 5,
    Artist: 4,
    Bartender: 4,
    Teacher: 4,
    Researcher: 3
  },
  southeast_asian: {
    Developer: 13,
    Engineer: 11,
    Entrepreneur: 10,
    Chef: 8,
    Bartender: 7,
    Teacher: 7,
    Designer: 6,
    Nurse: 6,
    Trader: 5,
    Journalist: 5,
    Barista: 4,
    Doctor: 4,
    Artist: 4,
    Musician: 3,
    Researcher: 3
  },
  anglophone: {
    Developer: 11,
    Designer: 10,
    Writer: 9,
    Journalist: 9,
    Lawyer: 8,
    Engineer: 7,
    Entrepreneur: 7,
    Researcher: 6,
    Actor: 6,
    Doctor: 5,
    Bartender: 5,
    Teacher: 5,
    Musician: 4,
    Photographer: 4,
    Artist: 4
  }
};
function traitBonuses(culture) {
  const t = culture.traits;
  return {
    Artist: Math.round(t.artisticEnergy * 4),
    Musician: Math.round(t.artisticEnergy * 3),
    DJ: Math.round((t.nightlife + t.artisticEnergy) * 2),
    Photographer: Math.round(t.creativity * 2),
    Writer: Math.round(t.creativity * 2),
    Actor: Math.round(t.artisticEnergy * 2),
    Influencer: Math.round((t.nightlife + t.socialOpenness) * 2),
    Bartender: Math.round(t.nightlife * 3),
    Barista: Math.round(t.socialOpenness * 2),
    Developer: Math.round(t.workIntensity * 2),
    Engineer: Math.round(t.workIntensity * 2),
    Founder: Math.round(t.ambition * 2),
    Entrepreneur: Math.round(t.ambition * 2),
    Trader: Math.round((t.ambition + t.wealthPressure) * 1.5),
    Doctor: Math.round(t.survivalPressure),
    Nurse: Math.round(t.survivalPressure),
    Student: Math.round((1 - t.survivalPressure) * 2),
    Florist: Math.round((1 - t.pace) * 2)
  };
}
function weightedPick(weights, rng) {
  const total = weights.reduce((s, [, w]) => s + w, 0);
  let cursor = randomInt(0, total - 1, rng);
  for (const [role, w] of weights) {
    cursor -= w;
    if (cursor < 0) return role;
  }
  return weights[weights.length - 1][0];
}
function pickRoles(culture, count, rng) {
  const base = REGION_WEIGHTS[culture.region];
  const bonuses = traitBonuses(culture);
  const table = ALL_ROLES.map((role) => {
    const w = (base[role] ?? 1) + (bonuses[role] ?? 0);
    return [role, Math.max(1, w)];
  });
  const result = [];
  const used = /* @__PURE__ */ new Set();
  for (let i = 0; i < count; i++) {
    const available = table.filter(([r]) => !used.has(r));
    const picked = weightedPick(available, rng);
    result.push(picked);
    used.add(picked);
  }
  return result;
}

// src/lib/simulation/movement.ts
function resolveLocation(action, phase) {
  switch (action) {
    case "sleep":
      return "Home";
    case "work":
      return "Office";
    case "eat":
      if (phase === "earlyMorning" || phase === "lateMorning") return "Café";
      if (phase === "earlyNoon" || phase === "lateNoon") return "Market";
      return "Bar";
    case "socialize":
      if (phase === "earlyMorning" || phase === "lateMorning") return "Café";
      if (phase === "earlyNoon" || phase === "lateNoon") return "Park";
      return "Bar";
    case "relax":
      if (phase === "lateEvening" || phase === "night" || phase === "lateNight") return "Home";
      if (phase === "lateMorning" || phase === "lateNoon") return "Library";
      return "Park";
  }
}

// src/lib/simulation/npcFactory.ts
var HIDDEN_TRAITS = [
  "fearOfFailure",
  "jealous",
  "insecure",
  "riskSeeking",
  "approvalSeeking"
];
function deriveInitialAction(personality, culture, rng) {
  const roll = rng.next();
  const workBias = personality.discipline / 100 * 0.5 + culture.traits.workIntensity * 0.3;
  const socialBias = personality.sociability / 100 * 0.3 + culture.traits.socialOpenness * 0.2;
  const sleepThresh = 0.15 + (1 - culture.traits.pace) * 0.1;
  if (roll < sleepThresh) return "sleep";
  if (roll < sleepThresh + workBias) return "work";
  if (roll < sleepThresh + workBias + socialBias) return "socialize";
  if (roll < sleepThresh + workBias + socialBias + 0.15) return "eat";
  return "relax";
}
function buildPersonality(rng, seed, culture) {
  const t = culture.traits;
  const traitIdx = randomInt(0, HIDDEN_TRAITS.length - 1, rng);
  const discipline = Math.round(randomBetween(20, 90, rng) * (0.5 + t.workIntensity * 0.5));
  const sociability = Math.round(randomBetween(20, 90, rng) * (0.3 + t.socialOpenness * 0.7));
  const ambition = Math.round(randomBetween(20, 90, rng) * (0.5 + t.ambition * 0.5));
  const resilience = Math.round(
    randomBetween(20, 90, rng) * (0.4 + t.survivalPressure * 0.3 + seed.economicPressure * 0.3)
  );
  return {
    discipline: Math.min(95, discipline),
    sociability: Math.min(95, sociability),
    ambition: Math.min(95, ambition),
    resilience: Math.min(95, resilience),
    hiddenTrait: HIDDEN_TRAITS[traitIdx]
  };
}
function buildNeeds(rng, seed, culture) {
  const t = culture.traits;
  const social = Math.round(
    randomBetween(25, 80, rng) * (0.35 + (1 - t.loneliness) * 0.65) * (0.5 + seed.socialIntensity * 0.5)
  );
  const fun = Math.round(
    randomBetween(25, 75, rng) * (0.4 + t.nightlife * 0.6)
  );
  const energy = Math.round(randomBetween(40, 85, rng));
  const money = Math.round(randomBetween(30, 80, rng));
  return {
    money: Math.min(100, money),
    energy: Math.min(100, energy),
    social: Math.min(100, social),
    fun: Math.min(100, fun)
  };
}
function buildFinances(rng, seed, culture, personality) {
  const t = culture.traits;
  const salaryMult = 1 + personality.ambition / 100 + t.luxuryLifestyle * 0.3;
  const rentMult = 1 + seed.economicPressure + t.luxuryLifestyle * 0.4;
  const money = Math.round(randomBetween(80, 900, rng) - seed.economicPressure * 300 - t.survivalPressure * 100);
  const salary = Math.round(randomBetween(8, 22, rng) * salaryMult);
  const rent = Math.round(randomBetween(12, 38, rng) * rentMult);
  const expenses = Math.round(randomBetween(3, 9, rng) * (1 + t.luxuryLifestyle * 0.4));
  const debt = seed.economicPressure > 0.6 || t.survivalPressure > 0.65 ? Math.round(randomBetween(0, 250, rng) * t.survivalPressure) : 0;
  return {
    money: Math.max(-50, money),
    salary,
    rent,
    expenses,
    debt
  };
}
function generateNPCs(world) {
  const rng = createSeededRng(world.seed);
  const culture = deriveCulture(world);
  const names = pickNames(culture.region, world.regionId, world.seed, 10);
  const roles = pickRoles(culture, 10, rng);
  return names.map(({ name, initials }, idx) => {
    const id = `npc-${idx}`;
    const role = roles[idx];
    const hue = randomInt(0, 360, rng);
    const age = randomInt(22, 50, rng);
    const personality = buildPersonality(rng, world, culture);
    const needs = buildNeeds(rng, world, culture);
    const finances = buildFinances(rng, world, culture, personality);
    const stress = Math.round(
      randomBetween(8, 38, rng) + world.stressLevel * 25 + culture.traits.pace * 10 + culture.traits.survivalPressure * 12
    );
    const relationships = {};
    const relCount = randomInt(2, 3, rng);
    for (let r = 0; r < relCount; r++) {
      const targetIdx = (idx + r + 1) % 10;
      const targetId = `npc-${targetIdx}`;
      relationships[targetId] = {
        affinity: Math.round(randomBetween(15, 80, rng) * (0.5 + culture.traits.socialOpenness * 0.5)),
        trust: Math.round(randomBetween(25, 75, rng))
      };
    }
    const mood = estimateMood(needs, Math.min(100, stress));
    const initialAction = deriveInitialAction(personality, culture, rng);
    const initialLocation = resolveLocation(initialAction, "earlyMorning");
    return {
      id,
      name,
      age,
      initials,
      role,
      hue,
      needs,
      personality,
      money: finances.money,
      salary: finances.salary,
      rent: finances.rent,
      expenses: finances.expenses,
      debt: finances.debt,
      missedOpportunities: 0,
      stress: Math.min(85, stress),
      mood,
      currentAction: initialAction,
      lastAction: "sleep",
      location: initialLocation,
      relationships,
      memories: [],
      activeOpportunity: null,
      lastMajorEvent: "Just arrived"
    };
  });
}

// src/lib/simulation/stress.ts
function stressFromState({ needs, money, missedOpportunities }) {
  const lowMoney = Math.max(0, 40 - needs.money);
  const debt = Math.max(0, -money);
  const exhaustion = Math.max(0, 45 - needs.energy);
  const isolation = Math.max(0, 40 - needs.social);
  const weighted = lowMoney * STRESS_WEIGHTS.lowMoney + debt * STRESS_WEIGHTS.debt + exhaustion * STRESS_WEIGHTS.exhaustion + Math.max(0, missedOpportunities) * STRESS_WEIGHTS.missedOpportunity + isolation * STRESS_WEIGHTS.isolation;
  return clampStat(weighted);
}
function applyActionStressImpact(stress, action, successBonus = 0) {
  const impact = ACTION_IMPACT[action].stress;
  return clampStat(stress + impact - successBonus);
}

// src/lib/simulation/relationships.ts
function stressBasedDegradation(relationship, stress) {
  if (stress < 70) return relationship;
  const penalty = (stress - 70) * 0.08;
  return {
    affinity: clampStat(relationship.affinity - penalty),
    trust: clampStat(relationship.trust - penalty * 0.75)
  };
}
function applySocialBoost(relationship, quality = 1) {
  const q = Math.max(0, Math.min(2, quality));
  return {
    affinity: clampStat(relationship.affinity + 2.2 * q),
    trust: clampStat(relationship.trust + 1.6 * q)
  };
}
function relationshipScore(relationship) {
  return relationship.affinity * 0.55 + relationship.trust * 0.45;
}

// src/lib/simulation/probabilities.ts
function weightedProbability(base, ...modifiers) {
  const p = modifiers.reduce((acc, value) => acc + value, base);
  return Math.max(0, Math.min(1, p));
}
function rollProbability(probability, rng) {
  return chance(probability, rng);
}

// src/lib/simulation/consequences.ts
function consequenceProbabilities(ctx) {
  const stressN = ctx.stress / 100;
  const lowEnergy = Math.max(0, (30 - ctx.energy) / 30);
  const lowSocial = Math.max(0, (35 - ctx.social) / 35);
  const debt = Math.max(0, -ctx.money) / 120;
  return {
    burnout: weightedProbability(0.01, stressN * 0.16, lowEnergy * 0.12),
    sickness: weightedProbability(0.01, stressN * 0.07, lowEnergy * 0.13),
    isolation: weightedProbability(0.02, lowSocial * 0.2, stressN * 0.06),
    missedDeadline: weightedProbability(0.02, stressN * 0.1, ctx.missedOpportunities * 0.015, debt * 0.05),
    emotionalWithdrawal: weightedProbability(0.015, stressN * 0.09, lowSocial * 0.1),
    regret: weightedProbability(0.01, ctx.missedOpportunities * 0.035, stressN * 0.04)
  };
}
function rollConsequences(ctx, rng) {
  const probs = consequenceProbabilities(ctx);
  return {
    burnout: rollProbability(probs.burnout, rng),
    sickness: rollProbability(probs.sickness, rng),
    isolation: rollProbability(probs.isolation, rng),
    missedDeadline: rollProbability(probs.missedDeadline, rng),
    emotionalWithdrawal: rollProbability(probs.emotionalWithdrawal, rng),
    regret: rollProbability(probs.regret, rng)
  };
}

// src/lib/simulation/eventBuilder.ts
function stamp(input, base) {
  return { id: input.id, ...base, day: input.day, phase: input.phase };
}
function buildEvent(input) {
  if (input.worldModifier)
    return stamp(input, { kind: "world", text: input.worldModifier });
  if (input.conflictWith)
    return stamp(input, { kind: "social", text: `${input.name} argued with ${input.conflictWith}` });
  if (input.burnout)
    return stamp(input, { kind: "mood", text: `${input.name} burned out — the crash finally came` });
  if (input.sickness)
    return stamp(input, { kind: "mood", text: `${input.name} fell sick — the body forced a stop` });
  if (input.isolation)
    return stamp(input, { kind: "social", text: `${input.name} pulled away from everyone around them` });
  if (input.emotionalWithdrawal)
    return stamp(input, { kind: "mood", text: `${input.name} went quiet — something closed off inside` });
  if (input.regret)
    return stamp(input, { kind: "mood", text: `${input.name} is sitting with the weight of things left undone` });
  if (input.opportunityMissed)
    return stamp(input, { kind: "work", text: `${input.name} let an opportunity slip — another one gone` });
  if (input.opportunityTitle)
    return stamp(input, { kind: "work", text: `${input.name} has a new opportunity: ${input.opportunityTitle}` });
  if (input.stressSpike)
    return stamp(input, { kind: "mood", text: `${input.name}'s stress spiked` });
  const actionText = describeAction(input.name, input.action ?? "relax");
  const kind = input.action === "work" ? "work" : input.action === "socialize" ? "social" : "mood";
  return stamp(input, { kind, text: actionText });
}
function describeAction(name, action) {
  switch (action) {
    case "sleep":
      return `${name} is resting`;
    case "work":
      return `${name} is working`;
    case "eat":
      return `${name} stopped for a meal`;
    case "socialize":
      return `${name} spent time with others`;
    case "relax":
      return `${name} is taking it easy`;
  }
}

// src/lib/simulation/actionWeights.ts
function baseActionWeight(action, ctx) {
  const { needs, money, stress, personality, opportunities, phase, relationshipScore: relationshipScore2 } = ctx;
  switch (action) {
    case "sleep":
      return (100 - needs.energy) * UTILITY_WEIGHT_COEFFICIENTS.sleep.lowEnergy + stress * UTILITY_WEIGHT_COEFFICIENTS.sleep.stress + (100 - personality.resilience) * UTILITY_WEIGHT_COEFFICIENTS.sleep.lowResilience + PHASE_ACTION_BONUS[phase].sleep;
    case "work":
      return (100 - needs.money) * UTILITY_WEIGHT_COEFFICIENTS.work.lowNeedMoney + (money < 0 ? UTILITY_WEIGHT_COEFFICIENTS.work.debtBonus : 0) + opportunities.work * UTILITY_WEIGHT_COEFFICIENTS.work.workOpportunity + personality.ambition * UTILITY_WEIGHT_COEFFICIENTS.work.ambition + personality.discipline * UTILITY_WEIGHT_COEFFICIENTS.work.discipline - stress * UTILITY_WEIGHT_COEFFICIENTS.work.stressPenalty + PHASE_ACTION_BONUS[phase].work;
    case "eat":
      return (100 - needs.energy) * UTILITY_WEIGHT_COEFFICIENTS.eat.lowEnergy + (100 - needs.fun) * UTILITY_WEIGHT_COEFFICIENTS.eat.lowFun + PHASE_ACTION_BONUS[phase].eat;
    case "socialize":
      return (100 - needs.social) * UTILITY_WEIGHT_COEFFICIENTS.socialize.lowSocial + opportunities.social * UTILITY_WEIGHT_COEFFICIENTS.socialize.socialOpportunity + personality.sociability * UTILITY_WEIGHT_COEFFICIENTS.socialize.sociability + relationshipScore2 * UTILITY_WEIGHT_COEFFICIENTS.socialize.relationship - stress * UTILITY_WEIGHT_COEFFICIENTS.socialize.stressPenalty + PHASE_ACTION_BONUS[phase].socialize;
    case "relax":
      return stress * UTILITY_WEIGHT_COEFFICIENTS.relax.stress + (100 - needs.fun) * UTILITY_WEIGHT_COEFFICIENTS.relax.lowFun + opportunities.leisure * UTILITY_WEIGHT_COEFFICIENTS.relax.leisureOpportunity - personality.ambition * UTILITY_WEIGHT_COEFFICIENTS.relax.ambitionPenalty + PHASE_ACTION_BONUS[phase].relax;
  }
}

// src/lib/simulation/scoring.ts
var ACTIONS = ["sleep", "work", "eat", "socialize", "relax"];
function scoreAction(action, ctx, rng) {
  let score = baseActionWeight(action, ctx);
  if (ctx.lastAction === action) score += INERTIA_BONUS;
  score += randomBetween(SCORE_RANDOM_MIN, SCORE_RANDOM_MAX, rng);
  return score;
}
function scoreAllActions(ctx, rng) {
  return ACTIONS.map((action) => ({ action, score: scoreAction(action, ctx, rng) }));
}
function pickTopAction(scores) {
  return [...scores].sort((a, b) => b.score - a.score)[0].action;
}

// src/lib/simulation/utilityAI.ts
function computeUtilityDecision(ctx, rng) {
  const scores = scoreAllActions(ctx, rng);
  return { action: pickTopAction(scores), scores };
}

// src/lib/simulation/opportunities.ts
var TEMPLATES = [
  {
    type: "jobOffer",
    title: "Job Offer",
    description: "A better position has opened up nearby.",
    risk: 0.25,
    rewardRange: [40, 120],
    stressImpact: -8
  },
  {
    type: "partyInvite",
    title: "Party Invite",
    description: "Someone is hosting a social gathering tonight.",
    risk: 0.05,
    rewardRange: [5, 15],
    stressImpact: -12
  },
  {
    type: "chanceEncounter",
    title: "Chance Encounter",
    description: "An unexpected meeting could lead somewhere interesting.",
    risk: 0.1,
    rewardRange: [10, 30],
    stressImpact: -5
  },
  {
    type: "riskyInvestment",
    title: "Risky Investment",
    description: "A high-stakes financial opportunity with uncertain return.",
    risk: 0.6,
    rewardRange: [80, 250],
    stressImpact: 15
  },
  {
    type: "helpRequest",
    title: "Help Request",
    description: "Someone close needs assistance — a chance to strengthen trust.",
    risk: 0.08,
    rewardRange: [0, 20],
    stressImpact: -6
  }
];
var oppCounter = 0;
function maybeSpawnOpportunity(npc, day, world, rng) {
  if (npc.activeOpportunity && !npc.activeOpportunity.resolved) return null;
  const spawnChance = 0.04 + world.opportunityDensity * 0.06;
  if (!chance(spawnChance, rng)) return null;
  const tIdx = randomInt(0, TEMPLATES.length - 1, rng);
  const tmpl = TEMPLATES[tIdx];
  const reward = Math.round(randomBetween(tmpl.rewardRange[0], tmpl.rewardRange[1], rng));
  const deadline = day + randomInt(1, 3, rng);
  return {
    id: `opp-${++oppCounter}`,
    type: tmpl.type,
    title: tmpl.title,
    description: tmpl.description,
    deadlineDay: deadline,
    risk: tmpl.risk,
    reward,
    stressImpact: tmpl.stressImpact,
    accepted: false,
    resolved: false
  };
}
function resolveExpiredOpportunities(npc, currentDay) {
  if (!npc.activeOpportunity) return npc;
  if (npc.activeOpportunity.resolved) return npc;
  if (currentDay <= npc.activeOpportunity.deadlineDay) return npc;
  return {
    ...npc,
    missedOpportunities: npc.missedOpportunities + 1,
    activeOpportunity: { ...npc.activeOpportunity, resolved: true }
  };
}
function opportunitiesToUtility(opp) {
  if (!opp || opp.resolved) return { work: 0, social: 0, leisure: 0 };
  switch (opp.type) {
    case "jobOffer":
      return { work: 20, social: 0, leisure: 0 };
    case "partyInvite":
      return { work: 0, social: 18, leisure: 5 };
    case "chanceEncounter":
      return { work: 5, social: 12, leisure: 8 };
    case "riskyInvestment":
      return { work: 15, social: 0, leisure: 0 };
    case "helpRequest":
      return { work: 0, social: 14, leisure: 0 };
  }
}

// src/lib/simulation/tick.ts
function addMemory(npc, mem) {
  const sorted = [...npc.memories.filter((m) => m.text !== mem.text), mem].sort((a, b) => b.impact - a.impact).slice(0, MEMORIES_MAX);
  return { ...npc, memories: sorted };
}
function syncNeedsMoney(npc) {
  let perceived;
  if (npc.money < 0) perceived = Math.max(0, 10 + npc.money / 20);
  else if (npc.money < 200) perceived = 10 + npc.money / 200 * 30;
  else if (npc.money < 500) perceived = 40 + (npc.money - 200) / 300 * 30;
  else perceived = Math.min(100, 70 + (npc.money - 500) / 500 * 30);
  return { ...npc, needs: { ...npc.needs, money: Math.round(perceived) } };
}
function tryAcceptOpportunity(npc, action, phase, rng, day) {
  const opp = npc.activeOpportunity;
  if (!opp || opp.accepted || opp.resolved) return { npc, event: null };
  const aligned = opp.type === "jobOffer" && action === "work" || opp.type === "partyInvite" && action === "socialize" && (phase === "earlyEvening" || phase === "lateEvening") || opp.type === "chanceEncounter" && action === "socialize" || opp.type === "riskyInvestment" && action === "work" && npc.personality.hiddenTrait === "riskSeeking" || opp.type === "helpRequest" && action === "socialize";
  if (!aligned) return { npc, event: null };
  if (!chance(0.2, rng)) return { npc, event: null };
  const resolvedOpp = { ...opp, accepted: true, resolved: true };
  const moneyGain = opp.reward;
  let updated = {
    ...npc,
    money: npc.money + moneyGain,
    stress: clampStat(npc.stress + opp.stressImpact),
    activeOpportunity: resolvedOpp,
    lastMajorEvent: `Accepted: ${opp.title}`
  };
  updated = addMemory(updated, {
    type: "success",
    text: `Accepted a ${opp.title.toLowerCase()}. Reward: $${moneyGain}.`,
    day,
    impact: 7
  });
  const event = {
    id: `${npc.id}-accept-${day}`,
    kind: opp.type === "partyInvite" || opp.type === "helpRequest" ? "social" : "work",
    text: `${npc.name} accepted a ${opp.title.toLowerCase()}`,
    day,
    phase
  };
  return { npc: updated, event };
}
function simulateTick(input) {
  const { npcs, day, phase, worldPressure, world, tickCount, worldEffects } = input;
  const rng = createSeededRng(world.seed ^ tickCount * 1664525 + 1013904223 >>> 0);
  const events = [];
  const updatedNpcs = [];
  const echoTriggers = [];
  const shouldEmitAction = (npcIdx) => (npcIdx + tickCount) % 3 === 0;
  const npcNames = {};
  for (const n of npcs) npcNames[n.id] = n.name;
  for (let npcIdx = 0; npcIdx < npcs.length; npcIdx++) {
    let n = { ...npcs[npcIdx] };
    const evtBase = { day, phase };
    const nameSeed = n.name.charCodeAt(0) ^ tickCount * 31 ^ npcIdx * 7;
    n = resolveExpiredOpportunities(n, day);
    n = syncNeedsMoney(n);
    if (worldEffects) {
      if (worldEffects.energyDelta) {
        n = { ...n, needs: { ...n.needs, energy: clampStat(n.needs.energy + worldEffects.energyDelta) } };
      }
      if (worldEffects.socialBoost) {
        n = { ...n, needs: { ...n.needs, social: clampStat(n.needs.social + worldEffects.socialBoost) } };
      }
      if (worldEffects.stressDelta) {
        n = { ...n, stress: clampStat(n.stress + worldEffects.stressDelta) };
      }
    }
    n = { ...n, needs: decayNeeds(n.needs) };
    const relEntries = Object.entries(n.relationships);
    const avgRelScore = relEntries.length > 0 ? relEntries.reduce((sum, [, r]) => sum + relationshipScore(r), 0) / relEntries.length : 50;
    const oppUtility = opportunitiesToUtility(n.activeOpportunity);
    const { action } = computeUtilityDecision(
      {
        phase: toSimPhase(phase),
        needs: n.needs,
        money: n.money,
        stress: n.stress,
        personality: n.personality,
        opportunities: oppUtility,
        worldPressure,
        relationshipScore: avgRelScore,
        lastAction: n.lastAction
      },
      rng
    );
    n = {
      ...n,
      needs: applyActionNeedsImpact(n.needs, action),
      lastAction: n.currentAction,
      currentAction: action,
      location: resolveLocation(action, phase)
    };
    const newStress = applyActionStressImpact(n.stress, action);
    const structuralStress = stressFromState({
      needs: n.needs,
      money: n.money,
      missedOpportunities: n.missedOpportunities
    });
    n = { ...n, stress: clampStat(Math.round(newStress * 0.7 + structuralStress * 0.3 + worldPressure * 4)) };
    if (action === "work") n = { ...n, money: n.money + n.salary };
    if (action === "eat") n = { ...n, money: n.money - n.expenses };
    if (phase === RENT_PHASE) n = { ...n, money: n.money - n.rent };
    const prevMood = n.mood;
    n = { ...n, mood: estimateMood(n.needs, n.stress) };
    n = { ...n, lastMajorEvent: computeLastMajorEvent(n, nameSeed) };
    const { npc: nAfterOpp, event: oppEvent } = tryAcceptOpportunity(n, action, phase, rng, day);
    n = nAfterOpp;
    if (oppEvent) events.push(oppEvent);
    if (action === "socialize" && relEntries.length > 0) {
      const targetIdx = Math.floor(rng.next() * relEntries.length);
      const [targetId, targetRel] = relEntries[targetIdx];
      const updated = applySocialBoost(targetRel, rng.next() * 2);
      n = { ...n, relationships: { ...n.relationships, [targetId]: updated } };
      if (chance(0.35, rng)) {
        const targetName = npcNames[targetId] ?? targetId;
        events.push({
          id: `${n.id}-rel-${tickCount}`,
          kind: "social",
          text: `${n.name} and ${targetName} spent time together`,
          day,
          phase
        });
      }
    }
    if (n.stress > 70) {
      const degraded = {};
      for (const [id, rel] of Object.entries(n.relationships)) {
        degraded[id] = stressBasedDegradation(rel, n.stress);
      }
      n = { ...n, relationships: degraded };
    }
    const consequences = rollConsequences(
      {
        stress: n.stress,
        energy: n.needs.energy,
        social: n.needs.social,
        money: n.money,
        missedOpportunities: n.missedOpportunities
      },
      rng
    );
    if (consequences.burnout) {
      n = {
        ...n,
        stress: clampStat(n.stress + 20),
        needs: { ...n.needs, energy: clampStat(n.needs.energy - 22) },
        lastMajorEvent: "Hit a wall — burned out"
      };
      const burnoutMem = { type: "conflict", text: "Crashed into burnout.", day, impact: 9 };
      n = addMemory(n, burnoutMem);
      echoTriggers.push({ npcId: n.id, npcName: n.name, memory: burnoutMem });
      events.push(buildEvent({ id: `${n.id}-burnout-${tickCount}`, name: n.name, burnout: true, ...evtBase }));
    }
    if (consequences.sickness) {
      n = {
        ...n,
        stress: clampStat(n.stress + 8),
        needs: {
          ...n.needs,
          energy: clampStat(n.needs.energy - 20),
          social: clampStat(n.needs.social - 10)
        },
        lastMajorEvent: "Sick and falling behind"
      };
      n = addMemory(n, { type: "conflict", text: "Was sick for a stretch.", day, impact: 6 });
      events.push(buildEvent({ id: `${n.id}-sick-${tickCount}`, name: n.name, sickness: true, ...evtBase }));
    }
    if (consequences.isolation) {
      const degradedRels = {};
      for (const [id, rel] of Object.entries(n.relationships)) {
        degradedRels[id] = { ...rel, affinity: clampStat(rel.affinity - 4) };
      }
      n = {
        ...n,
        needs: { ...n.needs, social: clampStat(n.needs.social - 20) },
        relationships: degradedRels,
        lastMajorEvent: "Pulling away from everyone"
      };
      n = addMemory(n, { type: "conflict", text: "Withdrew from everyone.", day, impact: 6 });
      events.push(buildEvent({ id: `${n.id}-iso-${tickCount}`, name: n.name, isolation: true, ...evtBase }));
    }
    if (consequences.emotionalWithdrawal) {
      const withdrawnRels = {};
      for (const [id, rel] of Object.entries(n.relationships)) {
        withdrawnRels[id] = { ...rel, trust: clampStat(rel.trust - 5) };
      }
      n = {
        ...n,
        needs: {
          ...n.needs,
          social: clampStat(n.needs.social - 15),
          fun: clampStat(n.needs.fun - 12)
        },
        relationships: withdrawnRels,
        lastMajorEvent: "Emotionally shut down"
      };
      n = addMemory(n, { type: "conflict", text: "Emotionally shut down for a while.", day, impact: 7 });
      events.push(buildEvent({ id: `${n.id}-emo-${tickCount}`, name: n.name, emotionalWithdrawal: true, ...evtBase }));
    }
    if (consequences.missedDeadline) {
      n = {
        ...n,
        missedOpportunities: n.missedOpportunities + 1,
        stress: clampStat(n.stress + 10),
        lastMajorEvent: "Missed a deadline"
      };
      n = addMemory(n, { type: "missedOpportunity", text: "Missed an important deadline.", day, impact: 7 });
      events.push(buildEvent({ id: `${n.id}-miss-${tickCount}`, name: n.name, opportunityMissed: true, ...evtBase }));
    }
    if (consequences.regret) {
      n = {
        ...n,
        missedOpportunities: n.missedOpportunities + 1,
        stress: clampStat(n.stress + 5),
        lastMajorEvent: "Sitting with regret"
      };
      n = addMemory(n, { type: "missedOpportunity", text: "A wave of regret for things left undone.", day, impact: 5 });
      events.push(buildEvent({ id: `${n.id}-regret-${tickCount}`, name: n.name, regret: true, ...evtBase }));
    }
    const newOpp = maybeSpawnOpportunity(n, day, world, rng);
    if (newOpp) {
      n = { ...n, activeOpportunity: newOpp };
      events.push(buildEvent({ id: `${n.id}-opp-${tickCount}`, name: n.name, opportunityTitle: newOpp.title, ...evtBase }));
    }
    if (shouldEmitAction(npcIdx) && (action === "work" || action === "socialize")) {
      const text = buildFeedLine(n.name, n.role, action, nameSeed);
      events.push({ id: `${n.id}-act-${tickCount}`, kind: action === "work" ? "work" : "social", text, day, phase });
    }
    if (prevMood !== n.mood && (n.mood === "stressed" || n.mood === "content" || n.mood === "hopeful")) {
      const moodText = n.mood === "stressed" ? `${n.name}'s mood darkened — pressure is building` : n.mood === "content" ? `${n.name} seems to have found some balance` : `${n.name} feels a quiet hope returning`;
      events.push({ id: `${n.id}-mood-${tickCount}`, kind: "mood", text: moodText, day, phase });
    }
    if (n.money < 0 && rng.next() < 0.1) {
      const finMem = { type: "financialStress", text: "Running out of money.", day, impact: 8 };
      n = addMemory(n, finMem);
      echoTriggers.push({ npcId: n.id, npcName: n.name, memory: finMem });
      events.push({ id: `${n.id}-fin-${tickCount}`, kind: "mood", text: `${n.name} is under financial pressure`, day, phase });
      n = { ...n, lastMajorEvent: "Struggling financially" };
    }
    updatedNpcs.push(n);
  }
  if (echoTriggers.length > 0) {
    const npcIndex = new Map(updatedNpcs.map((n, i) => [n.id, i]));
    for (const { npcId, npcName, memory } of echoTriggers) {
      const srcIdx = npcIndex.get(npcId);
      if (srcIdx === void 0) continue;
      const srcNpc = updatedNpcs[srcIdx];
      for (const [targetId, rel] of Object.entries(srcNpc.relationships)) {
        if (rel.affinity <= 35) continue;
        const echoImpact = Math.round(memory.impact * (rel.affinity / 100) * 0.4);
        if (echoImpact < 2) continue;
        const targetIdx = npcIndex.get(targetId);
        if (targetIdx === void 0) continue;
        const echoText = memory.type === "conflict" ? `${npcName} is burning out nearby` : memory.type === "financialStress" ? `${npcName} is under money pressure` : memory.type === "success" ? `${npcName} just had a real win` : `Something shifted for ${npcName}`;
        updatedNpcs[targetIdx] = addMemory(updatedNpcs[targetIdx], {
          type: "witnessed",
          text: echoText,
          impact: echoImpact,
          day
        });
      }
    }
  }
  return { npcs: updatedNpcs, events };
}

// src/lib/simulation/storyteller.ts
var EVENT_DEFS = [
  {
    title: "Rent increase",
    category: "economic",
    pressureDelta: 0.12,
    feedText: "Landlords raise rents across the district. Financial pressure rises.",
    npcEffects: { stressDelta: 8 },
    baseWeight: 6,
    affinities: { economicPressure: 2.5, stressLevel: 1 }
  },
  {
    title: "Economic uncertainty",
    category: "economic",
    pressureDelta: 0.1,
    feedText: "Market instability reaches the neighbourhood. Financial anxiety rises.",
    npcEffects: { stressDelta: 10 },
    baseWeight: 5,
    affinities: { economicPressure: 3 }
  },
  {
    title: "Market crash scare",
    category: "economic",
    pressureDelta: 0.14,
    feedText: "A sudden sell-off rattles the city. Everyone watches their savings.",
    npcEffects: { stressDelta: 12 },
    baseWeight: 4,
    affinities: { economicPressure: 2.5, workCulture: 0.8 }
  },
  {
    title: "Cost of living spike",
    category: "economic",
    pressureDelta: 0.11,
    feedText: "Prices climb at every corner shop. Money feels tighter than ever.",
    npcEffects: { stressDelta: 9 },
    baseWeight: 5,
    affinities: { economicPressure: 2.8 }
  },
  {
    title: "Hiring freeze",
    category: "economic",
    pressureDelta: 0.09,
    feedText: "Companies pause hiring. Ambition runs into a wall.",
    npcEffects: { stressDelta: 7 },
    baseWeight: 4,
    affinities: { economicPressure: 2, workCulture: 1.2 }
  },
  {
    title: "Job market surge",
    category: "economic",
    pressureDelta: -0.05,
    feedText: "New openings appear across sectors. Ambition stirs.",
    npcEffects: { stressDelta: -3 },
    baseWeight: 5,
    affinities: { opportunityDensity: 3, workCulture: 1 }
  },
  {
    title: "Local business boom",
    category: "economic",
    pressureDelta: -0.07,
    feedText: "Shops and studios are thriving. Optimism spreads through the streets.",
    npcEffects: { stressDelta: -5, socialBoost: 6 },
    baseWeight: 4,
    affinities: { opportunityDensity: 2.5, paceOfLife: 1 }
  },
  {
    title: "Startup funding wave",
    category: "economic",
    pressureDelta: -0.06,
    feedText: "Investment pours in. The city buzzes with new ventures.",
    npcEffects: { stressDelta: -2 },
    baseWeight: 3,
    affinities: { opportunityDensity: 2.5, workCulture: 1 }
  },
  {
    title: "Cold snap",
    category: "weather",
    pressureDelta: 0.05,
    feedText: "A cold front moves in. People stay indoors, energy drains faster.",
    npcEffects: { energyDelta: -10 },
    baseWeight: 5,
    affinities: { paceOfLife: 0.3 }
  },
  {
    title: "Unexpected heatwave",
    category: "weather",
    pressureDelta: 0.06,
    feedText: "A heatwave hits. People slow down and energy drains faster.",
    npcEffects: { energyDelta: -12 },
    baseWeight: 5
  },
  {
    title: "Storm warning",
    category: "weather",
    pressureDelta: 0.09,
    feedText: "A storm is forecast. People brace at home, social activity drops.",
    npcEffects: { socialBoost: -8, stressDelta: 6 },
    baseWeight: 4
  },
  {
    title: "Heavy rain",
    category: "weather",
    pressureDelta: 0.04,
    feedText: "Days of rain settle over the city. The mood turns inward.",
    npcEffects: { energyDelta: -5, socialBoost: -5 },
    baseWeight: 5
  },
  {
    title: "Clear bright week",
    category: "weather",
    pressureDelta: -0.05,
    feedText: "Sunlight pours over the rooftops. People breathe a little easier.",
    npcEffects: { energyDelta: 6, socialBoost: 4 },
    baseWeight: 5
  },
  {
    title: "First snow",
    category: "weather",
    pressureDelta: -0.03,
    feedText: "The first snow quiets the streets. A strange calm settles in.",
    npcEffects: { socialBoost: 5 },
    baseWeight: 3
  },
  {
    title: "Local festival",
    category: "social",
    pressureDelta: -0.1,
    feedText: "Festival lights up the Old Quarter. Social energy surges across the city.",
    npcEffects: { socialBoost: 15, stressDelta: -5 },
    baseWeight: 5,
    affinities: { socialIntensity: 2.8, paceOfLife: 1.2 }
  },
  {
    title: "Street fair",
    category: "social",
    pressureDelta: -0.12,
    feedText: "A street fair draws everyone out. The city feels alive.",
    npcEffects: { socialBoost: 18, stressDelta: -8 },
    baseWeight: 4,
    affinities: { socialIntensity: 2.5 }
  },
  {
    title: "Community gathering",
    category: "social",
    pressureDelta: -0.08,
    feedText: "Neighbours gather in the square. Tensions ease across the city.",
    npcEffects: { socialBoost: 10, stressDelta: -4 },
    baseWeight: 5,
    affinities: { socialIntensity: 2 }
  },
  {
    title: "Concert night",
    category: "social",
    pressureDelta: -0.07,
    feedText: "Music spills out of every venue. The night belongs to the crowd.",
    npcEffects: { socialBoost: 12, energyDelta: -4 },
    baseWeight: 4,
    affinities: { socialIntensity: 2.2 }
  },
  {
    title: "Food festival",
    category: "social",
    pressureDelta: -0.09,
    feedText: "Smoke and spice fill the streets. The city eats together.",
    npcEffects: { socialBoost: 12, stressDelta: -6 },
    baseWeight: 4,
    affinities: { socialIntensity: 2 }
  },
  {
    title: "Sports final fever",
    category: "social",
    pressureDelta: -0.04,
    feedText: "The whole city rallies behind the final. Bars overflow.",
    npcEffects: { socialBoost: 10, stressDelta: 2 },
    baseWeight: 3,
    affinities: { socialIntensity: 1.8, paceOfLife: 1 }
  },
  {
    title: "Nightlife surge",
    category: "social",
    pressureDelta: -0.05,
    feedText: "The clubs are full and the night runs long. Energy trades for connection.",
    npcEffects: { socialBoost: 14, energyDelta: -4 },
    baseWeight: 3,
    affinities: { socialIntensity: 2.5 }
  },
  {
    title: "Transit strike",
    category: "civic",
    pressureDelta: 0.08,
    feedText: "Transport disrupted. Long commutes drain everyone.",
    npcEffects: { energyDelta: -8, stressDelta: 5 },
    baseWeight: 5,
    affinities: { paceOfLife: 1.5, stressLevel: 1 }
  },
  {
    title: "Illness wave",
    category: "civic",
    pressureDelta: 0.15,
    feedText: "A minor illness spreads through the district. Energy reserves collapse.",
    npcEffects: { energyDelta: -18, stressDelta: 6 },
    baseWeight: 4,
    affinities: { stressLevel: 1.5 }
  },
  {
    title: "Power outage",
    category: "civic",
    pressureDelta: 0.07,
    feedText: "A rolling power outage disrupts routines across the district.",
    npcEffects: { energyDelta: -6, stressDelta: 8 },
    baseWeight: 4,
    affinities: { stressLevel: 0.8 }
  },
  {
    title: "Construction chaos",
    category: "civic",
    pressureDelta: 0.06,
    feedText: "Roadworks tear up the centre. Everything takes longer.",
    npcEffects: { energyDelta: -5, stressDelta: 5 },
    baseWeight: 4,
    affinities: { paceOfLife: 1.2 }
  },
  {
    title: "Policy debate",
    category: "civic",
    pressureDelta: 0.05,
    feedText: "A contentious new policy divides the city. Nerves fray.",
    npcEffects: { stressDelta: 4 },
    baseWeight: 4,
    affinities: { stressLevel: 1 }
  },
  {
    title: "Public holiday",
    category: "civic",
    pressureDelta: -0.1,
    feedText: "A public holiday empties the offices. The city exhales.",
    npcEffects: { stressDelta: -10, energyDelta: 5, socialBoost: 6 },
    baseWeight: 5,
    affinities: { paceOfLife: 0.8 }
  },
  {
    title: "Infrastructure upgrade",
    category: "civic",
    pressureDelta: -0.04,
    feedText: "New transit lines open. The daily grind gets a little lighter.",
    npcEffects: { stressDelta: -3 },
    baseWeight: 3,
    affinities: { opportunityDensity: 1 }
  },
  {
    title: "Quiet start",
    category: "civic",
    pressureDelta: 0,
    feedText: "The city stirs slowly into the day.",
    npcEffects: void 0,
    baseWeight: 4
  }
];
function computeWaveTail(pressureDelta) {
  const abs = Math.abs(pressureDelta);
  if (abs >= 0.1) return 0.5;
  if (abs >= 0.06) return 0.3;
  return 0;
}
function effectiveWeight(e, world) {
  let w = e.baseWeight;
  if (e.affinities) {
    for (const key of Object.keys(e.affinities)) {
      const mult = e.affinities[key];
      w *= 1 + mult * world[key];
    }
  }
  return Math.max(0.1, w);
}
function weightedPick2(items, rng) {
  const total = items.reduce((s, [, w]) => s + w, 0);
  let cursor = rng.next() * total;
  for (const [item, w] of items) {
    cursor -= w;
    if (cursor < 0) return item;
  }
  return items[items.length - 1][0];
}
function buildWorldEventSchedule(world, days) {
  const rng = createSeededRng((world.seed ^ 1459703389) >>> 0);
  const schedule = [];
  let lastCategory = null;
  const usedTitles = /* @__PURE__ */ new Set();
  for (let day = 1; day <= days; day++) {
    let candidates = EVENT_DEFS.filter(
      (e) => e.category !== lastCategory && !usedTitles.has(e.title)
    );
    if (candidates.length === 0) {
      candidates = EVENT_DEFS.filter((e) => e.category !== lastCategory);
    }
    const table = candidates.map(
      (e) => [e, effectiveWeight(e, world)]
    );
    const picked = weightedPick2(table, rng);
    schedule.push({
      day,
      title: picked.title,
      category: picked.category,
      pressureDelta: picked.pressureDelta,
      feedText: picked.feedText,
      npcEffects: picked.npcEffects,
      waveTail: computeWaveTail(picked.pressureDelta)
    });
    lastCategory = picked.category;
    usedTitles.add(picked.title);
  }
  return schedule;
}
function eventForDay(schedule, day) {
  if (day < 1 || day > schedule.length) return null;
  return schedule[day - 1];
}
function clampPressure(p) {
  return Math.max(0.05, Math.min(0.9, p));
}
var MIDDAY_HINTS = [
  "Midweek pressure building across the city.",
  "The grind settles in — shoulders a little heavier today.",
  "Lunch crowds thin out fast; people are pushing through.",
  "A restless hum runs under the afternoon.",
  "End of the working week. Moods are mixed.",
  "Some are coasting toward the weekend, others falling behind.",
  "The city's rhythm wavers in the early afternoon.",
  "Quiet tension threads through the lunch hour."
];
function midDayWorldHint(day, phase, world) {
  if (phase !== "lateNoon") return null;
  if (day % 7 !== 3 && day % 7 !== 5) return null;
  const rng = createSeededRng((world.seed ^ day * 2654435761 >>> 0) >>> 0);
  return MIDDAY_HINTS[Math.floor(rng.next() * MIDDAY_HINTS.length)];
}

// src/lib/simulation/player.ts
var H = "Home";
var O = "Office";
var C = "Café";
var P = "Park";
var B = "Bar";
var MODELS = {
  student: {
    plan: [["rest", H], ["work", O], ["social", C], ["work", O], ["rest", H], ["social", B], ["social", B], ["rest", H]],
    pay: 1,
    payJitter: 1,
    workEnergy: 5,
    workMood: -1,
    benefit: 4,
    start: { energy: 75, mood: 70, money: 30, social: 60 }
  },
  junior_dev: {
    plan: [["rest", H], ["work", O], ["social", C], ["work", O], ["work+", O], ["social", B], ["rest", H], ["rest", H]],
    pay: 5,
    payJitter: 0,
    workEnergy: 7,
    workMood: -1,
    benefit: 0,
    start: { energy: 80, mood: 70, money: 55, social: 45 }
  },
  designer: {
    plan: [["rest", H], ["work", O], ["social", C], ["work", O], ["social", P], ["social", B], ["rest", H], ["rest", H]],
    pay: 5,
    payJitter: 1,
    workEnergy: 6,
    workMood: 0,
    benefit: 0,
    start: { energy: 80, mood: 70, money: 50, social: 55 }
  },
  artist: {
    plan: [["rest", H], ["rest", H], ["work", H], ["work", H], ["social", C], ["social", B], ["work", H], ["rest", H]],
    pay: 2,
    payJitter: 4,
    workEnergy: 5,
    workMood: 2,
    benefit: 0,
    start: { energy: 70, mood: 65, money: 30, social: 50 }
  },
  freelancer: {
    plan: [["rest", H], ["work", C], ["work", C], ["social", P], ["work+", H], ["social", B], ["rest", H], ["rest", H]],
    pay: 4,
    payJitter: 3,
    workEnergy: 6,
    workMood: 0,
    benefit: 0,
    start: { energy: 75, mood: 65, money: 45, social: 45 }
  },
  office_worker: {
    plan: [["rest", H], ["work", O], ["social", C], ["work", O], ["work+", O], ["social", B], ["rest", H], ["rest", H]],
    pay: 4,
    payJitter: 0,
    workEnergy: 6,
    workMood: -2,
    benefit: 0,
    start: { energy: 80, mood: 70, money: 60, social: 50 }
  },
  service_worker: {
    plan: [["work", C], ["work", C], ["work", C], ["social", P], ["rest", H], ["social", B], ["rest", H], ["rest", H]],
    pay: 3,
    payJitter: 1,
    workEnergy: 7,
    workMood: -2,
    benefit: 0,
    start: { energy: 75, mood: 65, money: 35, social: 55 }
  },
  healthcare: {
    plan: [["work", O], ["work", O], ["work", O], ["work+", O], ["rest", H], ["social", B], ["rest", H], ["rest", H]],
    pay: 3,
    payJitter: 0,
    workEnergy: 9,
    workMood: 0,
    benefit: 0,
    start: { energy: 75, mood: 65, money: 55, social: 40 }
  },
  education: {
    plan: [["rest", H], ["work", O], ["work", O], ["social", C], ["work+", H], ["rest", H], ["rest", H], ["rest", H]],
    pay: 4,
    payJitter: 0,
    workEnergy: 7,
    workMood: 1,
    benefit: 0,
    start: { energy: 75, mood: 70, money: 45, social: 50 }
  },
  hospitality: {
    plan: [["rest", H], ["rest", H], ["social", P], ["work", B], ["work", B], ["work", B], ["work", B], ["rest", H]],
    pay: 2,
    payJitter: 3,
    workEnergy: 6,
    workMood: -1,
    benefit: 0,
    start: { energy: 70, mood: 65, money: 35, social: 60 }
  },
  blue_collar: {
    plan: [["work", O], ["work", O], ["social", C], ["work", O], ["rest", H], ["social", B], ["rest", H], ["rest", H]],
    pay: 4,
    payJitter: 0,
    workEnergy: 9,
    workMood: -1,
    benefit: 0,
    start: { energy: 85, mood: 65, money: 45, social: 50 }
  },
  unemployed: {
    plan: [["rest", H], ["errand", C], ["rest", H], ["errand", H], ["social", P], ["rest", H], ["rest", H], ["rest", H]],
    pay: 0,
    payJitter: 0,
    workEnergy: 0,
    workMood: 0,
    benefit: 2,
    start: { energy: 75, mood: 55, money: 35, social: 45 }
  }
};
var PHASE_INDEX = {
  earlyMorning: 0,
  lateMorning: 1,
  earlyNoon: 2,
  lateNoon: 3,
  earlyEvening: 4,
  lateEvening: 5,
  night: 6,
  lateNight: 7
};
var SLEEP_PHASES = /* @__PURE__ */ new Set(["earlyMorning", "night", "lateNight"]);
var EVENING_PHASES = /* @__PURE__ */ new Set(["earlyEvening", "lateEvening"]);
function modelFor(archetype) {
  return MODELS[archetype] ?? MODELS.office_worker;
}
function initialPlayerState(archetype) {
  return { ...modelFor(archetype).start, location: "Home", activity: "rest" };
}
var INITIAL_PLAYER_STATE = initialPlayerState("office_worker");
function jitter(seed, day, phaseIdx, salt, span) {
  if (span <= 0) return 0;
  let h = 2166136261 ^ seed >>> 0;
  for (const v of [day, phaseIdx, salt]) {
    h = Math.imul(h ^ v, 16777619) >>> 0;
    h = Math.imul(h ^ h >>> 13, 1540483477) >>> 0;
  }
  return h % (2 * span + 1) - span;
}
function tickPlayerState(prev, ctx) {
  const m = modelFor(ctx.archetype);
  const phaseIdx = PHASE_INDEX[ctx.phase] ?? 0;
  const w = ctx.world;
  const [planned, plannedLoc] = m.plan[phaseIdx];
  let energy = prev.energy;
  let mood = prev.mood;
  let money = prev.money;
  let social = prev.social;
  if (phaseIdx === 0) {
    money += m.benefit - (2 + Math.round(w.economicPressure * 4));
    const fx = ctx.worldEffects;
    if (fx) {
      mood -= Math.round((fx.stressDelta ?? 0) / 2);
      energy += Math.round((fx.energyDelta ?? 0) / 2);
      social += Math.round((fx.socialBoost ?? 0) / 2);
    }
  }
  let activity;
  let location = plannedLoc;
  if (planned === "work+") {
    activity = w.workCulture >= 0.55 ? "work" : "rest";
    if (activity === "rest") location = H;
  } else {
    activity = planned;
  }
  if (activity === "work" && energy < 8) {
    activity = "rest";
    location = H;
    mood -= 3;
  } else if ((activity === "social" || activity === "errand") && energy < 15) {
    activity = "rest";
    location = H;
  } else if (activity === "social" && location !== P && money < 8) {
    location = P;
    mood -= 2;
  } else if (activity === "rest" && EVENING_PHASES.has(ctx.phase) && social < 25 && energy >= 30) {
    activity = "social";
    location = money >= 8 ? B : P;
  }
  if (activity === "rest") location = H;
  switch (activity) {
    case "work":
      energy -= m.workEnergy;
      money += Math.max(0, m.pay + jitter(w.seed, ctx.day, phaseIdx, 1, m.payJitter));
      mood += m.workMood - Math.round(w.workCulture * 3);
      social += 1;
      break;
    case "social":
      energy -= 4;
      if (location === C) money -= 1 + Math.round(w.economicPressure * 2);
      else if (location === B) money -= 2 + Math.round(w.economicPressure * 3);
      social += Math.max(1, Math.round((100 - social) * (0.12 + w.socialIntensity * 0.12)));
      mood += 4;
      break;
    case "errand":
      energy -= 3;
      money -= 1;
      mood += -2 + jitter(w.seed, ctx.day, phaseIdx, 2, 2);
      break;
    case "rest":
      energy += Math.max(1, Math.round((100 - energy) * (SLEEP_PHASES.has(ctx.phase) ? 0.22 : 0.08)));
      social -= SLEEP_PHASES.has(ctx.phase) ? 1 : 3;
      mood += 1;
      break;
  }
  if (energy < 20) mood -= 2;
  if (money < 15) mood -= 2;
  if (social < 20) mood -= 2;
  const baseline = 65 - Math.round(ctx.worldPressure * 25);
  mood += Math.round((baseline - mood) * 0.15);
  mood += jitter(w.seed, ctx.day, phaseIdx, 3, 1);
  const clamp = (v) => Math.max(0, Math.min(100, v));
  return {
    energy: clamp(energy),
    mood: clamp(mood),
    money: clamp(money),
    social: clamp(social),
    location,
    activity
  };
}

// src/lib/simulation/runner.ts
function createRun(regionId, lat, lng, runSeed, playerState = null, playerArchetype = null) {
  const world = buildWorldSeed(regionId, lat, lng, runSeed);
  const worldPressure = computeWorldPressureProfile(world).pressure;
  const schedule = buildWorldEventSchedule(world, DAYS_PER_WEEK);
  const initialNpcs = generateNPCs(world);
  const { npcs, events } = simulateTick({
    npcs: initialNpcs,
    day: 1,
    phase: "earlyMorning",
    worldPressure,
    world,
    tickCount: 0
  });
  return {
    initialNpcs,
    events,
    state: {
      world,
      schedule,
      npcs,
      day: 1,
      phaseIndex: 1,
      tickCount: 1,
      worldPressure,
      worldEvent: "",
      activeWave: null,
      playerState,
      playerArchetype: playerState ? playerArchetype ?? "office_worker" : null,
      ended: false
    }
  };
}
function stepRun(prev) {
  const { npcs, day, phaseIndex, worldPressure, world, schedule, tickCount, playerState, activeWave } = prev;
  const phase = DAY_PHASES[phaseIndex];
  let worldEffects = void 0;
  let newActiveWave = activeWave;
  if (phaseIndex === 0) {
    const storyEvent = eventForDay(schedule, day);
    if (storyEvent?.npcEffects) {
      worldEffects = storyEvent.npcEffects;
      newActiveWave = {
        stressDelta: storyEvent.npcEffects.stressDelta ?? 0,
        energyDelta: storyEvent.npcEffects.energyDelta ?? 0,
        socialBoost: storyEvent.npcEffects.socialBoost ?? 0,
        waveTail: storyEvent.waveTail ?? 0
      };
    } else if (activeWave && activeWave.waveTail > 0) {
      const decStress = Math.round(activeWave.stressDelta * activeWave.waveTail);
      const decEnergy = Math.round(activeWave.energyDelta * activeWave.waveTail);
      const decSocial = Math.round(activeWave.socialBoost * activeWave.waveTail);
      if (decStress !== 0 || decEnergy !== 0 || decSocial !== 0) {
        worldEffects = { stressDelta: decStress, energyDelta: decEnergy, socialBoost: decSocial };
        newActiveWave = { stressDelta: decStress, energyDelta: decEnergy, socialBoost: decSocial, waveTail: activeWave.waveTail };
      } else {
        newActiveWave = null;
      }
    }
  }
  const { npcs: updatedNpcs, events } = simulateTick({
    npcs,
    day,
    phase,
    worldPressure,
    world,
    tickCount,
    worldEffects
  });
  const nextPhaseIndex = (phaseIndex + 1) % PHASES_PER_DAY;
  const nextDay = nextPhaseIndex === 0 ? day + 1 : day;
  let newPressure = worldPressure;
  let newWorldEvent = prev.worldEvent;
  if (nextPhaseIndex === 0) {
    const storyEvent = eventForDay(schedule, nextDay);
    if (storyEvent) {
      newPressure = clampPressure(worldPressure + storyEvent.pressureDelta);
      newWorldEvent = storyEvent.feedText;
      events.push({ id: `world-day${nextDay}`, kind: "world", text: storyEvent.feedText, day: nextDay, phase: "earlyMorning" });
    }
  }
  const hint = midDayWorldHint(day, phase, world);
  if (hint) {
    events.push({ id: `hint-${day}-${tickCount}`, kind: "world", text: hint, day, phase });
  }
  const nextPlayerState = playerState ? tickPlayerState(playerState, {
    phase,
    day,
    worldPressure,
    world,
    archetype: prev.playerArchetype ?? "office_worker",
    worldEffects
  }) : null;
  const ended = nextDay > DAYS_PER_WEEK && nextPhaseIndex === 0;
  return {
    simulated: { day, phase },
    events,
    state: {
      ...prev,
      npcs: updatedNpcs,
      day: ended ? DAYS_PER_WEEK : nextDay,
      phaseIndex: ended ? PHASES_PER_DAY - 1 : nextPhaseIndex,
      tickCount: tickCount + 1,
      worldPressure: newPressure,
      worldEvent: ended ? "The week is over." : newWorldEvent,
      activeWave: newActiveWave,
      playerState: nextPlayerState,
      ended
    }
  };
}

// src/lib/llm/situation.ts
var TRAIT_PHRASE = {
  fearOfFailure: "quietly afraid of falling short",
  jealous: "prone to measuring themselves against others",
  insecure: "second-guessing their own decisions",
  riskSeeking: "drawn to the edge of the unknown",
  approvalSeeking: "still waiting to feel it's enough"
};
function stressBand(s) {
  if (s >= 78) return "crisis";
  if (s >= 58) return "stressed";
  if (s >= 38) return "warm";
  return "calm";
}
function moneyBand(m) {
  if (m < 0) return "broke";
  if (m < 150) return "tight";
  if (m < 500) return "stable";
  return "comfortable";
}
function energyBand(e) {
  if (e < 20) return "drained";
  if (e < 45) return "low";
  if (e < 72) return "ok";
  return "fresh";
}
function roleCategory(role) {
  const r = role.toLowerCase();
  if (/engineer|developer|analyst|lawyer|accountant|consultant|manager|director|executive/.test(r)) return "professional";
  if (/artist|designer|musician|writer|photographer|filmmaker|illustrator/.test(r)) return "creative";
  if (/teacher|nurse|doctor|therapist|counselor|caregiver|social worker/.test(r)) return "caregiver";
  if (/student|intern/.test(r)) return "student";
  return "service";
}
function makeFlavorKey(roleCat, trait, timeOfDay, mBand) {
  return `${roleCat}_${trait}_${timeOfDay}_${mBand}`;
}
function situationOf(npc, phase) {
  const timeOfDay = toSimPhase(phase);
  const sBand = stressBand(npc.stress);
  const mBand = moneyBand(npc.money);
  const eBand = energyBand(npc.needs.energy);
  const opp = npc.activeOpportunity && !npc.activeOpportunity.resolved ? npc.activeOpportunity : null;
  const mem = npc.memories.length > 0 ? npc.memories[0] : null;
  const flavorKey = makeFlavorKey(roleCategory(npc.role), npc.personality.hiddenTrait, timeOfDay, mBand);
  const key = [
    npc.role,
    npc.currentAction,
    timeOfDay,
    sBand,
    mBand,
    eBand,
    npc.mood,
    npc.personality.hiddenTrait,
    opp ? opp.type : "_",
    mem ? mem.type : "_",
    flavorKey
  ].join("|");
  return {
    key,
    flavorKey,
    role: npc.role,
    action: npc.currentAction,
    location: npc.location,
    timeOfDay,
    stressBand: sBand,
    moneyBand: mBand,
    energyBand: eBand,
    mood: npc.mood,
    trait: npc.personality.hiddenTrait,
    traitPhrase: TRAIT_PHRASE[npc.personality.hiddenTrait],
    topMemory: mem ? mem.text : null,
    topMemoryType: mem ? mem.type : "none",
    opportunityTitle: opp ? opp.title : null,
    opportunityType: opp ? opp.type : "none"
  };
}
function hashId(id) {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}
function pickVariant(variants, npcId) {
  if (variants.length === 0) return "";
  return variants[hashId(npcId) % variants.length];
}
var TIME_PHRASE = {
  morning: "this morning",
  afternoon: "this afternoon",
  evening: "this evening",
  night: "tonight"
};
function actionLines(sit) {
  const role = sit.role.toLowerCase();
  const when = TIME_PHRASE[sit.timeOfDay];
  const at = sit.location;
  switch (sit.action) {
    case "work":
      return [
        `The ${role} is deep in work ${when}, ${at} holding their full attention.`,
        `Heads-down ${when} — the kind of focus that swallows the hours.`,
        `Another stretch of work ${when}, ${at}.`,
        `The ${role} pushes through the workload ${when}.`
      ];
    case "socialize":
      return [
        `Out among people ${when}, ${at} alive with conversation.`,
        `The ${role} is being social ${when} — trading energy for company.`,
        `Catching up with others ${when}, ${at}.`,
        `Time spent with people ${when}, for better or worse.`
      ];
    case "eat":
      return [
        `A meal ${when}, ${at} — one of the day's small anchors.`,
        `The ${role} stops to eat ${when}.`,
        `Refuelling ${when}, ${at}.`,
        `A pause for food ${when}.`
      ];
    case "relax":
      return [
        `Resting ${when}, ${at} — not asleep, just not working.`,
        `The ${role} steps back ${when}.`,
        `Quiet time ${when}. From the outside it looks like nothing.`,
        `A rare unhurried moment ${when}.`
      ];
    case "sleep":
      return [
        `Asleep ${when} — the only stretch the day stops following.`,
        `The ${role} has gone quiet ${when}.`,
        `Resting fully ${when}, ${at}.`,
        `Out cold ${when}.`
      ];
    default:
      return [`The ${role} is somewhere ${when}, ${at}.`];
  }
}
function stateLines(sit) {
  if (sit.stressBand === "crisis")
    return [
      "The pressure has become background noise — always there, rarely addressed.",
      "Running on habit and adrenaline; the edge is close.",
      "Something in the posture says the numbers aren't adding up."
    ];
  if (sit.stressBand === "stressed")
    return [
      "Under weight, but mostly keeping it together.",
      "It shows in small ways — shorter answers, longer pauses.",
      "Not breaking, but not resting either."
    ];
  if (sit.opportunityType !== "none")
    return [
      "There's a decision on the table, and the window is narrowing.",
      "Something could change here, if they reach for it."
    ];
  if (sit.energyBand === "drained")
    return [
      "Every action costs a little more than it should right now.",
      "The tiredness is physical now — in the eyes, in the pace."
    ];
  if (sit.moneyBand === "broke" || sit.moneyBand === "tight")
    return [
      "The money sits quietly underneath everything else.",
      "Watching the balance more than usual."
    ];
  if (sit.mood === "content" || sit.mood === "hopeful")
    return [
      "There's a quiet steadiness to the moment.",
      "Something feels, briefly, like it might be enough."
    ];
  return [
    "Getting through the day.",
    "The ordinary weight of an ordinary stretch of time."
  ];
}
function memoryClause(type) {
  switch (type) {
    case "success":
      return "still buoyed by a recent win";
    case "conflict":
      return "still shaking off a recent conflict";
    case "financialStress":
      return "money worries lingering underneath";
    case "missedOpportunity":
      return "a missed chance still nagging";
    case "gotHelp":
      return "quietly grateful for help received";
    case "witnessed":
      return "carrying something that happened to someone close";
    default:
      return null;
  }
}
function cap(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
function fallbackVariants(sit, count) {
  const actions = actionLines(sit);
  const states = stateLines(sit);
  const mem = memoryClause(sit.topMemoryType);
  const seed = hashId(sit.key);
  const out = [];
  for (let i = 0; i < count; i++) {
    const a = actions[(seed + i) % actions.length];
    const trait = /^still\b/i.test(sit.traitPhrase) ? `${cap(sit.traitPhrase)}.` : `Still ${sit.traitPhrase}.`;
    const state = states[(seed + i) % states.length];
    const middle = mem ? `${cap(mem)}.` : trait;
    const end = mem || (seed + i) % 2 === 0 ? state : trait;
    out.push(middle === end ? `${a} ${middle}` : `${a} ${middle} ${end}`);
  }
  return out;
}
function playerAction(state, phase) {
  switch (state.activity) {
    case "work":
    case "errand":
      return "work";
    case "social":
      return "socialize";
    case "rest":
      return phase === "night" || phase === "lateNight" ? "sleep" : "relax";
    default:
      if (state.location === "Office") return "work";
      if (state.location === "Home") return "relax";
      return "socialize";
  }
}
function moodLabel(mood) {
  if (mood >= 70) return "content";
  if (mood >= 50) return "neutral";
  if (mood >= 30) return "restless";
  return "stressed";
}
function situationOfPlayer(player, state, phase) {
  const timeOfDay = toSimPhase(phase);
  const action = playerAction(state, phase);
  const stressProxy = Math.max(0, 100 - state.mood);
  const sBand = stressBand(stressProxy);
  const mBand = moneyBand(state.money * 5);
  const eBand = energyBand(state.energy);
  const mood = moodLabel(state.mood);
  const trait = "approvalSeeking";
  const roleCat = player.professionArchetype ?? "service";
  const flavorKey = makeFlavorKey(roleCat, trait, timeOfDay, mBand);
  const key = [
    roleCat,
    action,
    timeOfDay,
    sBand,
    mBand,
    eBand,
    mood,
    trait,
    "_",
    "_",
    flavorKey
  ].join("|");
  return {
    key,
    flavorKey,
    role: player.professionTitle || player.archetype,
    action,
    location: state.location,
    timeOfDay,
    stressBand: sBand,
    moneyBand: mBand,
    energyBand: eBand,
    mood,
    trait,
    traitPhrase: TRAIT_PHRASE[trait],
    topMemory: null,
    topMemoryType: "none",
    opportunityTitle: null,
    opportunityType: "none"
  };
}

// skill-src/lifesim-cli.ts
var VERSION = "1.0.0";
var SCRIPT = "node scripts/lifesim.mjs";
var ARCHETYPES = [
  "student",
  "junior_dev",
  "designer",
  "artist",
  "freelancer",
  "office_worker",
  "service_worker",
  "healthcare",
  "education",
  "hospitality",
  "blue_collar",
  "unemployed"
];
var DEFAULT_JOB_TITLE = {
  student: "student",
  junior_dev: "junior developer",
  designer: "designer",
  artist: "artist",
  freelancer: "freelancer",
  office_worker: "office worker",
  service_worker: "shop assistant",
  healthcare: "nurse",
  education: "teacher",
  hospitality: "bartender",
  blue_collar: "electrician",
  unemployed: "job seeker"
};
var USAGE = `LifeSim ${VERSION} — deterministic city-life simulation (JSON output)

Usage:
  ${SCRIPT} cities <query> [--limit N]     Find cities by name or country
  ${SCRIPT} featured                       List featured cities
  ${SCRIPT} run --city <id|name> [options] Simulate and print a snapshot
  ${SCRIPT} help | version

Run options:
  --city <id|name>        City id (e.g. c-tokyo) or name (e.g. "Tokyo")   [required]
  --seed <0..4294967295>  Run seed. Omit for a random one (always echoed back)
  --day <1..7>            Stop at this day (default: run the full week)
  --phase <phase>         Stop after this phase of --day (default: lateNight)
                          ${DAY_PHASES.join(" | ")}
  --npc <id|name>         Focus the cast on one NPC (full memories)
  --player-name <name>    Add the user as a player character
  --player-job <title>    Player profession title (free text)
  --player-archetype <a>  ${ARCHETYPES.join(" | ")}
  --timeline              Include end-of-day snapshots for every simulated day
  --feed <N>              Number of feed lines to include (default ${FEED_MAX}, max 200)
  --compact               Print single-line JSON
`;
var CliError = class extends Error {
};
function round2(n) {
  return Math.round(n * 100) / 100;
}
function roundPlayer(ps) {
  return {
    energy: Math.round(ps.energy),
    mood: Math.round(ps.mood),
    money: Math.round(ps.money),
    social: Math.round(ps.social),
    location: ps.location,
    activity: ps.activity
  };
}
function normPhase(s) {
  return s.toLowerCase().replace(/[^a-z]/g, "");
}
function parsePhase(raw) {
  const hit = DAY_PHASES.find((p) => normPhase(p) === normPhase(raw) || normPhase(PHASE_LABELS[p]) === normPhase(raw));
  if (!hit) throw new CliError(`Unknown phase "${raw}". Use one of: ${DAY_PHASES.join(", ")}`);
  return hit;
}
function parseIntIn(raw, name, min, max) {
  if (!/^\d+$/.test(raw.trim())) throw new CliError(`--${name} must be an integer between ${min} and ${max}`);
  const n = Number(raw);
  if (n < min || n > max) throw new CliError(`--${name} must be between ${min} and ${max}`);
  return n;
}
function cityOut(c) {
  return { id: c.id, name: c.name, country: c.country, lat: c.lat, lng: c.lng };
}
function resolveCity(raw) {
  const q = raw.trim();
  if (!q || q.length > 80) throw new CliError("--city must be a city id or name (max 80 chars)");
  const byId = getCityById(q) ?? getCityById(q.toLowerCase());
  if (byId) return { city: byId, alternatives: [] };
  const matches = searchCities(q, 5);
  if (matches.length === 0) {
    throw new CliError(`No city matches "${q}". Try: ${SCRIPT} cities <query>`);
  }
  return { city: matches[0], alternatives: matches.slice(1) };
}
function resolveNpc(npcs, raw) {
  const q = raw.trim().toLowerCase();
  const hit = npcs.find((n) => n.id.toLowerCase() === q) ?? npcs.find((n) => n.name.toLowerCase() === q) ?? npcs.find((n) => n.name.toLowerCase().includes(q));
  if (!hit) {
    throw new CliError(`No NPC matches "${raw}". Cast: ${npcs.map((n) => `${n.id} (${n.name})`).join(", ")}`);
  }
  return hit;
}
function ruleBasedLine(sit, id) {
  return pickVariant(fallbackVariants(sit, 4), id);
}
function npcOut(npc, start, all, phase, full) {
  const sit = situationOf(npc, phase);
  const nameOf = (id) => all.find((n) => n.id === id)?.name ?? id;
  const opp = npc.activeOpportunity && !npc.activeOpportunity.resolved ? npc.activeOpportunity : null;
  const relationships = Object.entries(npc.relationships).map(([id, r]) => ({ withId: id, withName: nameOf(id), affinity: Math.round(r.affinity), trust: Math.round(r.trust) })).sort((a, b) => b.affinity - a.affinity);
  return {
    id: npc.id,
    name: npc.name,
    age: npc.age,
    role: npc.role,
    doing: npc.currentAction,
    previously: npc.lastAction,
    location: npc.location,
    mood: npc.mood,
    stress: Math.round(npc.stress),
    needs: {
      energy: Math.round(npc.needs.energy),
      social: Math.round(npc.needs.social),
      fun: Math.round(npc.needs.fun),
      money: Math.round(npc.needs.money)
    },
    finances: {
      money: Math.round(npc.money),
      salary: npc.salary,
      rent: npc.rent,
      debt: Math.round(npc.debt)
    },
    hiddenTrait: npc.personality.hiddenTrait,
    traitPhrase: sit.traitPhrase,
    lastMajorEvent: npc.lastMajorEvent,
    missedOpportunities: npc.missedOpportunities,
    opportunity: opp ? { title: opp.title, type: opp.type, description: opp.description, deadlineDay: opp.deadlineDay, accepted: opp.accepted } : null,
    memories: (full ? npc.memories : npc.memories.slice(0, 2)).map((m) => ({
      day: m.day,
      type: m.type,
      text: m.text,
      impact: m.impact
    })),
    relationships: full ? relationships : relationships.slice(0, 3),
    arc: start ? {
      stressStart: Math.round(start.stress),
      stressNow: Math.round(npc.stress),
      moneyStart: Math.round(start.money),
      moneyNow: Math.round(npc.money),
      moodStart: start.mood,
      moodNow: npc.mood
    } : null,
    situationKey: sit.key,
    ruleBasedLine: ruleBasedLine(sit, npc.id)
  };
}
function situationBrief(sit) {
  return {
    role: sit.role,
    action: sit.action,
    location: sit.location,
    timeOfDay: sit.timeOfDay,
    stressBand: sit.stressBand,
    moneyBand: sit.moneyBand,
    energyBand: sit.energyBand,
    mood: sit.mood,
    traitPhrase: sit.traitPhrase,
    topMemory: sit.topMemory,
    opportunityTitle: sit.opportunityTitle
  };
}
function cmdCities(query, limitRaw) {
  if (!query) throw new CliError(`Usage: ${SCRIPT} cities <query>`);
  const limit = limitRaw ? parseIntIn(limitRaw, "limit", 1, 50) : 8;
  return { query, total: CITIES.length, matches: searchCities(query.slice(0, 80), limit).map(cityOut) };
}
function cmdRun(o) {
  if (!o.city) throw new CliError(`--city is required. Example: ${SCRIPT} run --city "Tokyo" --seed 42`);
  const { city, alternatives } = resolveCity(o.city);
  const seed = o.seed !== void 0 ? parseIntIn(o.seed, "seed", 0, 4294967295) : (Date.now() ^ (Math.random() * 4294967295 | 0)) >>> 0;
  const targetDay = o.day !== void 0 ? parseIntIn(o.day, "day", 1, 7) : 7;
  const targetPhase = o.phase !== void 0 ? parsePhase(o.phase) : "lateNight";
  const feedMax = o.feed !== void 0 ? parseIntIn(o.feed, "feed", 0, 200) : FEED_MAX;
  let player = null;
  if (o["player-name"] !== void 0) {
    const name = o["player-name"].trim().slice(0, 40);
    if (!name) throw new CliError("--player-name cannot be empty");
    const archetypeRaw = (o["player-archetype"] ?? "office_worker").trim().toLowerCase();
    if (!ARCHETYPES.includes(archetypeRaw)) {
      throw new CliError(`Unknown --player-archetype "${archetypeRaw}". Use one of: ${ARCHETYPES.join(", ")}`);
    }
    const job = (o["player-job"] ?? DEFAULT_JOB_TITLE[archetypeRaw]).trim().slice(0, 60);
    player = {
      name,
      age: 0,
      gender: "",
      archetype: job,
      professionTitle: job,
      professionArchetype: archetypeRaw,
      professionDomain: "other"
    };
  }
  const created = createRun(
    city.id,
    city.lat,
    city.lng,
    seed,
    player ? initialPlayerState(player.professionArchetype) : null,
    player ? player.professionArchetype : null
  );
  let state = created.state;
  const label = `${city.name}, ${city.country}`;
  let feed = [
    { id: "init-world", kind: "world", text: `Life begins in ${label}.`, day: 1, phase: "earlyMorning" },
    ...created.events.slice().reverse()
  ];
  const startPressure = state.worldPressure;
  let clock = { day: 1, phase: "earlyMorning" };
  const timeline = [];
  const targetIndex = (targetDay - 1) * DAY_PHASES.length + DAY_PHASES.indexOf(targetPhase);
  const indexOf = (c) => (c.day - 1) * DAY_PHASES.length + DAY_PHASES.indexOf(c.phase);
  while (!state.ended && indexOf(clock) < targetIndex) {
    const step = stepRun(state);
    state = step.state;
    clock = step.simulated;
    feed = [...step.events.slice().reverse(), ...feed].slice(0, Math.max(feedMax, FEED_MAX));
    if (o.timeline && clock.phase === "lateNight") {
      timeline.push({
        day: clock.day,
        worldEvent: state.schedule[clock.day - 1]?.title ?? null,
        pressureAfter: round2(state.worldPressure),
        npcs: state.npcs.map((n) => ({
          id: n.id,
          name: n.name,
          stress: Math.round(n.stress),
          mood: n.mood,
          money: Math.round(n.money),
          lastMajorEvent: n.lastMajorEvent
        })),
        player: state.playerState ? roundPlayer(state.playerState) : null
      });
    }
  }
  const focus = o.npc ? resolveNpc(state.npcs, o.npc) : null;
  const castNpcs = focus ? [focus] : state.npcs;
  const startById = new Map(created.initialNpcs.map((n) => [n.id, n]));
  const cast = castNpcs.map((n) => npcOut(n, startById.get(n.id), state.npcs, clock.phase, focus !== null));
  const groups = /* @__PURE__ */ new Map();
  const addToPlan = (sit, id, name) => {
    const g = groups.get(sit.key) ?? { situation: sit, npcIds: [], names: [] };
    g.npcIds.push(id);
    g.names.push(name);
    groups.set(sit.key, g);
  };
  for (const n of castNpcs) addToPlan(situationOf(n, clock.phase), n.id, n.name);
  let playerOut = null;
  if (player && state.playerState) {
    const ps = state.playerState;
    const sit = situationOfPlayer(player, ps, clock.phase);
    if (!focus) addToPlan(sit, "player", player.name);
    playerOut = {
      name: player.name,
      profession: player.professionTitle,
      archetype: player.professionArchetype,
      state: roundPlayer(ps),
      situationKey: sit.key,
      ruleBasedLine: ruleBasedLine(sit, "player")
    };
  }
  const ws = state.world;
  const reproduceParts = [`${SCRIPT} run --city ${city.id} --seed ${seed}`];
  if (o.day !== void 0 || o.phase !== void 0) reproduceParts.push(`--day ${targetDay} --phase ${targetPhase}`);
  if (player) {
    reproduceParts.push(`--player-name ${JSON.stringify(player.name)} --player-job ${JSON.stringify(player.professionTitle)} --player-archetype ${player.professionArchetype}`);
  }
  if (focus) reproduceParts.push(`--npc ${focus.id}`);
  if (o.timeline) reproduceParts.push("--timeline");
  if (o.feed !== void 0) reproduceParts.push(`--feed ${feedMax}`);
  return {
    lifesim: VERSION,
    reproduce: reproduceParts.join(" "),
    world: {
      cityId: city.id,
      city: city.name,
      country: city.country,
      label,
      lat: city.lat,
      lng: city.lng,
      seed,
      otherMatches: alternatives.map((c) => `${c.name}, ${c.country} (${c.id})`),
      texture: deriveCityTexture(city),
      tendencies: {
        economicPressure: round2(ws.economicPressure),
        socialIntensity: round2(ws.socialIntensity),
        workCulture: round2(ws.workCulture),
        opportunityDensity: round2(ws.opportunityDensity),
        stressLevel: round2(ws.stressLevel),
        paceOfLife: round2(ws.paceOfLife)
      },
      pressure: {
        start: round2(startPressure),
        startLabel: computeWorldPressureProfile(ws).label,
        now: round2(state.worldPressure)
      },
      mood: computeWorldMood(state.worldPressure),
      currentEvent: state.ended ? "The week is over." : state.worldEvent || `Life begins in ${label}.`
    },
    clock: {
      day: clock.day,
      phase: clock.phase,
      phaseLabel: PHASE_LABELS[clock.phase],
      weekComplete: state.ended,
      tick: state.tickCount
    },
    worldEvents: state.schedule.filter((e) => e.day <= clock.day).map((e) => ({ day: e.day, title: e.title, category: e.category, text: e.feedText, pressureDelta: round2(e.pressureDelta) })),
    narrationPlan: [...groups.entries()].map(([key, g]) => ({
      key,
      count: g.npcIds.length,
      npcIds: g.npcIds,
      names: g.names,
      situation: situationBrief(g.situation)
    })),
    cast,
    player: playerOut,
    feed: feed.slice(0, feedMax).map((e) => ({ day: e.day ?? null, phase: e.phase ?? null, kind: e.kind, text: e.text })),
    ...o.timeline ? { timeline } : {}
  };
}
function main(argv) {
  const [command, ...rest] = argv;
  try {
    let result;
    let compact = false;
    switch (command) {
      case void 0:
      case "help":
      case "--help":
      case "-h":
        process.stdout.write(USAGE);
        return 0;
      case "version":
      case "--version":
        process.stdout.write(`${VERSION}
`);
        return 0;
      case "featured":
        result = { featured: FEATURED_CITIES.map(cityOut) };
        break;
      case "cities": {
        const { values, positionals } = parseArgs({
          args: rest,
          allowPositionals: true,
          options: { limit: { type: "string" }, compact: { type: "boolean" } }
        });
        compact = values.compact ?? false;
        result = cmdCities(positionals.join(" ").trim() || void 0, values.limit);
        break;
      }
      case "run": {
        const { values } = parseArgs({
          args: rest,
          allowPositionals: false,
          options: {
            city: { type: "string" },
            seed: { type: "string" },
            day: { type: "string" },
            phase: { type: "string" },
            npc: { type: "string" },
            "player-name": { type: "string" },
            "player-job": { type: "string" },
            "player-archetype": { type: "string" },
            timeline: { type: "boolean" },
            feed: { type: "string" },
            compact: { type: "boolean" }
          }
        });
        compact = values.compact ?? false;
        result = cmdRun(values);
        break;
      }
      default:
        throw new CliError(`Unknown command "${command}". Run: ${SCRIPT} help`);
    }
    process.stdout.write(JSON.stringify(result, null, compact ? 0 : 2) + "\n");
    return 0;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    process.stderr.write(JSON.stringify({ error: message }) + "\n");
    return err instanceof CliError || err?.code?.startsWith("ERR_PARSE_ARGS") ? 2 : 1;
  }
}
process.exitCode = main(process.argv.slice(2));
