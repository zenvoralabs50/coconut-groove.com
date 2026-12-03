import 'dotenv/config';
import mongoose from 'mongoose';
import Admin from './models/Admin.js';
import Category from './models/Category.js';
import Product from './models/Product.js';
import Coupon from './models/Coupon.js';
import { connectDB } from './config/db.js';

const img = (q) => `https://images.unsplash.com/${q}?auto=format&fit=crop&w=900&q=80`;
const rand = (min, max) => Math.floor(Math.random() * (max - min + 1) + min);
const price = (min, max) => Math.round(rand(min, max) / 10) * 10;

const categories = [
  ['Beverages', 'beverages'],
  ['Mocktails', 'mocktails'],
  ['Appetizers', 'appetizers'],
  ['Traditional', 'traditional'],
  ['Mandi Special', 'mandi-special'],
  ['Naan', 'naan'],
  ['Pan Asian', 'pan-asian'],
  ['Pasta, Noodles & Rice', 'pasta-noodles-rice'],
  ['BBQ Platter', 'bbq-platter'],
  ['Chicken BBQ', 'chicken-bbq'],
  ['Mutton BBQ', 'mutton-bbq'],
  ['Beef BBQ', 'beef-bbq'],
  ['Seafood BBQ', 'seafood-bbq'],
  ['Steaks', 'steaks'],
  ['Burgers & Sandwiches', 'burgers-sandwiches'],
  ['Desserts', 'desserts'],
  ['Soups', 'soups'],
  ['Salads', 'salads'],
  ['Around the World', 'around-the-world']
].map(([name, slug], i) => ({ name, slug, order: i + 1, active: true }));

const P = (name, slug, min, max, desc, image, flags = {}) => ({
  name, slug, price: price(min, max), description: desc, image, ...flags
});

const productDefs = [
  P('Fresh Lime Soda', 'beverages', 280, 450, 'Chilled lime soda with a balanced sweet and tangy finish.', img('photo-1513558161293-cdaf765ed2fd'), { popular: true }),
  P('Iced Peach Tea', 'beverages', 320, 520, 'Brewed tea infused with peach and served over ice.', img('photo-1556679343-c7306c1976bc'), {}),
  P('Classic Cold Coffee', 'beverages', 380, 620, 'Smooth cold coffee blended for a rich, refreshing taste.', img('photo-1461023058943-07fcbe16d735'), { popular: true }),
  P('Mineral Sparkler', 'beverages', 220, 380, 'Light sparkling beverage served chilled with citrus notes.', img('photo-1497534446932-c925b458314e'), {}),

  P('Virgin Mojito', 'mocktails', 420, 650, 'Mint, lime, and soda muddled into a crisp, cooling mocktail.', img('photo-1551538827-9c037cb4f32a'), { popular: true }),
  P('Pineapple Sunrise', 'mocktails', 450, 700, 'Tropical pineapple blend with citrus and a vibrant finish.', img('photo-1544145945-f90425340c7e'), { newArrival: true }),
  P('Blue Lagoon Cooler', 'mocktails', 480, 720, 'A refreshing blue citrus cooler, sweet-tart and eye-catching.', img('photo-1536935338788-846bb9981813'), {}),
  P('Berry Basil Fizz', 'mocktails', 460, 690, 'Mixed berries with basil and fizz for a bright, aromatic sip.', img('photo-1560512823-829485b8bf24'), {}),

  P('Crispy Dynamite Bites', 'appetizers', 750, 1150, 'Crunchy bites tossed in a creamy, mildly spicy sauce.', img('photo-1626645738196-c2a7c87a8f58'), { popular: true }),
  P('Loaded Potato Skins', 'appetizers', 680, 1050, 'Golden potato skins topped with cheese, herbs, and house sauce.', img('photo-1563379926898-05f4575a45d8'), {}),
  P('Chicken Cheese Rolls', 'appetizers', 720, 1100, 'Crispy rolls filled with seasoned chicken and melted cheese.', img('photo-1601050690597-df0568f70950'), { newArrival: true }),
  P('Spiced Hummus Platter', 'appetizers', 650, 980, 'Creamy hummus served with warm bread and fresh accompaniments.', img('photo-1577805947697-89e18249d767'), { dietary: ['Vegetarian'] }),

  P('Chicken Karahi', 'traditional', 1550, 2250, 'A traditional karahi simmered with tomatoes, ginger, and green chilies.', img('photo-1603894584373-5ac82b2ae398'), { popular: true }),
  P('Mutton Qorma', 'traditional', 2100, 3100, 'Tender mutton cooked in a rich, aromatic traditional qorma gravy.', img('photo-1545247181-516773cae754'), {}),
  P('Daal Tarka', 'traditional', 620, 980, 'Comforting lentils finished with a fragrant garlic and cumin tarka.', img('photo-1546833999-b9f581a1996d'), { dietary: ['Vegetarian'] }),
  P('Palak Paneer', 'traditional', 980, 1450, 'Soft paneer cubes in a creamy spinach gravy with mild spices.', img('photo-1601050690597-df0568f70950'), { dietary: ['Vegetarian'], newArrival: true }),

  P('Chicken Mandi (Single)', 'mandi-special', 1250, 1850, 'Aromatic mandi rice served with tender spiced chicken and sauce.', img('photo-1563379091339-03b21ab4a4f8'), { popular: true }),
  P('Mutton Mandi (Single)', 'mandi-special', 1850, 2750, 'Slow-cooked mutton over fragrant mandi rice with traditional spices.', img('photo-1633945274405-b6c8069047b0'), { popular: true }),
  P('Mixed Mandi Platter', 'mandi-special', 3200, 4600, 'A sharing platter of mandi rice with assorted meats and accompaniments.', img('photo-1544025162-d76694265947'), { newArrival: true }),
  P('Mandi Rice with Grilled Chicken', 'mandi-special', 1450, 2150, 'Smoky grilled chicken paired with spiced mandi rice and dips.', img('photo-1598515214211-89d3c73ae83b'), {}),

  P('Plain Naan', 'naan', 80, 150, 'Soft, freshly baked naan — a perfect companion to every meal.', img('photo-1600628421055-4d30de868b8f'), {}),
  P('Garlic Naan', 'naan', 120, 220, 'Naan brushed with garlic butter and topped with fresh herbs.', img('photo-1600628421055-4d30de868b8f'), { popular: true }),
  P('Roghni Naan', 'naan', 140, 240, 'Fluffy naan with a sesame topping and a rich, buttery finish.', img('photo-1600628421055-4d30de868b8f'), {}),
  P('Cheese Naan', 'naan', 260, 420, 'Warm naan stuffed with melted cheese, baked to golden perfection.', img('photo-1600628421055-4d30de868b8f'), { newArrival: true }),

  P('Thai Basil Stir-Fry', 'pan-asian', 1250, 1850, 'Wok-tossed chicken with Thai basil, chili, and savory aromatics.', img('photo-1512058564366-18510be2db19'), { popular: true }),
  P('Sweet Chili Sesame Chicken', 'pan-asian', 1180, 1750, 'Crispy chicken glazed in sweet chili sauce with toasted sesame.', img('photo-1525755662778-989d0524087e'), {}),
  P('Korean BBQ Bowl', 'pan-asian', 1350, 1950, 'A hearty bowl with Korean-style BBQ, rice, and fresh toppings.', img('photo-1546069901-ba9599a7e63c'), { newArrival: true }),
  P('Vegetable Teriyaki', 'pan-asian', 980, 1450, 'Stir-fried seasonal vegetables in a glossy teriyaki glaze.', img('photo-1512621776951-a57141f2eefd'), { dietary: ['Vegetarian'] }),

  P('Creamy Alfredo Pasta', 'pasta-noodles-rice', 1250, 1850, 'Fettuccine tossed in a rich Alfredo sauce with grilled chicken.', img('photo-1645112411341-6c4fd023714a'), { popular: true }),
  P('Spicy Arrabbiata Penne', 'pasta-noodles-rice', 1150, 1700, 'Penne in a bold tomato-chili sauce with garlic and herbs.', img('photo-1563379926898-05f4575a45d8'), {}),
  P('Chicken Hakka Noodles', 'pasta-noodles-rice', 1050, 1550, 'Wok-fried noodles with chicken, vegetables, and savory sauce.', img('photo-1585032226651-759b368d7246'), {}),
  P('Egg Fried Rice Special', 'pasta-noodles-rice', 850, 1350, 'Fragrant fried rice with egg, scallions, and light seasoning.', img('photo-1603133872878-684f208fb84b'), { newArrival: true }),

  P('Mixed BBQ Platter (2 Persons)', 'bbq-platter', 2600, 3800, 'An assortment of grilled chicken and kebabs with naan and dips.', img('photo-1555939594-58d7cb561ad1'), { popular: true }),
  P('Family BBQ Feast', 'bbq-platter', 4200, 6200, 'A generous family platter featuring our best BBQ selections.', img('photo-1544025162-d76694265947'), { popular: true }),
  P('Grill & Sizzle Platter', 'bbq-platter', 2900, 4300, 'Sizzling grilled meats served with sauces, salad, and bread.', img('photo-1529692236671-f1f6cf9683ba'), {}),
  P('Chef’s BBQ Sampler', 'bbq-platter', 2400, 3600, 'A curated sampler of signature BBQ items for sharing.', img('photo-1555939594-58d7cb561ad1'), { newArrival: true }),

  P('Chicken Malai Boti', 'chicken-bbq', 1350, 1950, 'Creamy, mildly spiced chicken boti grilled over charcoal.', img('photo-1599487488170-d11ec9c172f0'), { popular: true }),
  P('Chicken Tikka (Quarter)', 'chicken-bbq', 850, 1350, 'Classic chicken tikka marinated in spices and flame-grilled.', img('photo-1628294895950-9805252327bc'), {}),
  P('Chicken Reshmi Kebab', 'chicken-bbq', 1250, 1850, 'Soft, silky chicken kebabs with delicate seasoning.', img('photo-1603360946369-dc9bb6258143'), {}),
  P('Spicy Chicken Wings BBQ', 'chicken-bbq', 980, 1500, 'Chargrilled wings coated in a smoky, spicy glaze.', img('photo-1567620832903-9fc6debc209f'), { newArrival: true }),

  P('Mutton Seekh Kebab', 'mutton-bbq', 1650, 2450, 'Juicy minced mutton kebabs with traditional spices, grilled hot.', img('photo-1603360946369-dc9bb6258143'), { popular: true }),
  P('Mutton Chops', 'mutton-bbq', 1950, 2850, 'Tender mutton chops marinated and chargrilled to perfection.', img('photo-1544025162-d76694265947'), {}),
  P('Mutton Boti', 'mutton-bbq', 1750, 2550, 'Succulent mutton cubes grilled with aromatic spices.', img('photo-1529692236671-f1f6cf9683ba'), {}),
  P('Mutton Ribs Special', 'mutton-bbq', 2200, 3200, 'Slow-marinated ribs finished on the grill for deep flavor.', img('photo-1544025162-d76694265947'), { newArrival: true }),

  P('Beef Seekh Kebab', 'beef-bbq', 1450, 2150, 'Classic beef seekh kebabs, smoky and perfectly seasoned.', img('photo-1603360946369-dc9bb6258143'), { popular: true }),
  P('Beef Boti', 'beef-bbq', 1550, 2300, 'Tender beef cubes marinated in spices and grilled over coals.', img('photo-1555939594-58d7cb561ad1'), {}),
  P('Beef Behari Kebab', 'beef-bbq', 1650, 2450, 'Thin, flavorful beef strips in a traditional Behari marinade.', img('photo-1529692236671-f1f6cf9683ba'), {}),
  P('Smoky Beef Ribs', 'beef-bbq', 2350, 3450, 'Rich, smoky beef ribs glazed and grilled for a bold bite.', img('photo-1544025162-d76694265947'), { newArrival: true }),

  P('Grilled Prawns Skewers', 'seafood-bbq', 2200, 3200, 'Juicy prawns marinated in garlic butter and grilled on skewers.', img('photo-1565680018434-b513d5e5fd47'), { popular: true }),
  P('BBQ Fish Fillet', 'seafood-bbq', 1850, 2750, 'Tender fish fillet seasoned and grilled with lemon and herbs.', img('photo-1519708227418-c8fd9a32b7a2'), {}),
  P('Chargrilled Calamari', 'seafood-bbq', 1950, 2850, 'Calamari grilled with spices and served with a zesty dip.', img('photo-1599487488170-d11ec9c172f0'), {}),
  P('Seafood Grill Mix', 'seafood-bbq', 2800, 4100, 'A mixed seafood grill featuring prawns and fish, made to share.', img('photo-1559737558-2f5a35f4523b'), { newArrival: true }),

  P('Classic Pepper Steak', 'steaks', 2650, 3850, 'Grilled steak topped with cracked pepper sauce and sides.', img('photo-1600891964092-4316c288032e'), { popular: true }),
  P('Mushroom Cream Steak', 'steaks', 2750, 3950, 'Juicy steak finished with a rich mushroom cream sauce.', img('photo-1558030006-450675393462'), {}),
  P('Sizzling Chicken Steak', 'steaks', 1850, 2750, 'Tender chicken steak served sizzling with sauce and vegetables.', img('photo-1432139555190-58524dae6a55'), {}),
  P('Jalapeño Cheese Steak', 'steaks', 2850, 4100, 'Bold steak topped with jalapeño heat and melted cheese.', img('photo-1600891964092-4316c288032e'), { newArrival: true }),

  P('Signature Beef Burger', 'burgers-sandwiches', 980, 1450, 'Juicy beef patty with cheese, fresh lettuce, and house sauce.', img('photo-1568901346375-23c9450c58cd'), { popular: true }),
  P('Crispy Chicken Burger', 'burgers-sandwiches', 880, 1350, 'Crunchy chicken fillet with mayo, pickles, and soft bun.', img('photo-1606755962773-d324e0a13086'), { popular: true }),
  P('Club Sandwich Supreme', 'burgers-sandwiches', 950, 1450, 'Triple-layer chicken and egg sandwich served with fries.', img('photo-1528735602780-2552fd46c7af'), {}),
  P('Grilled Panini Sandwich', 'burgers-sandwiches', 920, 1380, 'Pressed panini with chicken, cheese, and roasted peppers.', img('photo-1553909489-cd47e0907980'), { newArrival: true }),

  P('Molten Chocolate Cake', 'desserts', 650, 980, 'Warm chocolate cake with a gooey molten center.', img('photo-1624353365286-3f8d62daad51'), { popular: true }),
  P('Lotus Cheesecake', 'desserts', 720, 1100, 'Creamy cheesecake with a Lotus biscuit base and topping.', img('photo-1533134242443-d4fd215305ad'), {}),
  P('Kheer Delight', 'desserts', 520, 820, 'Traditional creamy rice kheer with a delicate sweetness.', img('photo-1488477181946-6428a0291777'), {}),
  P('Brownie Sundae', 'desserts', 680, 1050, 'Fudgy brownie served with ice cream and chocolate drizzle.', img('photo-1563805042-7684c019e1cb'), { newArrival: true }),

  P('Chicken Corn Soup', 'soups', 520, 780, 'Classic chicken and sweet corn soup, warm and comforting.', img('photo-1547592166-23ac45744acd'), { popular: true }),
  P('Hot & Sour Soup', 'soups', 550, 820, 'Tangy, spicy soup with chicken, vegetables, and egg ribbons.', img('photo-1547592166-23ac45744acd'), {}),
  P('Cream of Mushroom Soup', 'soups', 580, 860, 'Velvety mushroom soup finished with cream and herbs.', img('photo-1476718406336-bb5a9690ee2a'), {}),
  P('Tomato Basil Soup', 'soups', 540, 800, 'Smooth tomato soup with basil, served warm and aromatic.', img('photo-1547592166-23ac45744acd'), { newArrival: true }),

  P('Fresh Garden Salad', 'salads', 620, 950, 'Crisp greens, cucumber, tomatoes, and a light house dressing.', img('photo-1512621776951-a57141f2eefd'), { dietary: ['Vegetarian'] }),
  P('Chicken Caesar Salad', 'salads', 880, 1320, 'Romaine, grilled chicken, croutons, parmesan, and Caesar dressing.', img('photo-1550304943-4f24f54ddde9'), { popular: true }),
  P('Greek Feta Salad', 'salads', 780, 1180, 'Tomatoes, olives, cucumber, and feta with olive oil dressing.', img('photo-1540189549336-e6e99c3679fe'), {}),
  P('Quinoa Power Bowl', 'salads', 920, 1380, 'Protein-rich quinoa with greens, veggies, and citrus dressing.', img('photo-1512621776951-a57141f2eefd'), { newArrival: true, dietary: ['Vegetarian'] }),

  P('Italian Margherita Flatbread', 'around-the-world', 980, 1480, 'Thin flatbread with tomato, basil, and mozzarella — Italian inspired.', img('photo-1604068549290-dea0e4a305ca'), {}),
  P('Mexican Chicken Tacos', 'around-the-world', 1050, 1580, 'Soft tacos filled with spiced chicken, salsa, and fresh toppings.', img('photo-1551504734-5ee1c4a1479b'), { popular: true }),
  P('Mediterranean Mezze Plate', 'around-the-world', 1150, 1720, 'A selection of Mediterranean bites with dips and warm bread.', img('photo-1540189549336-e6e99c3679fe'), { newArrival: true }),
  P('American Loaded Nachos', 'around-the-world', 980, 1520, 'Crispy nachos topped with cheese, salsa, and seasoned chicken.', img('photo-1513456852971-30c0b8199d4d'), {})
];

const extraByCat = {
  'beverages': [['Mint Lemonade','Fresh mint and lemon over crushed ice.','photo-1523677011781-c91d1bbe2f9e'],['Mango Lassi','Creamy mango yogurt blend, chilled and smooth.','photo-1527661591475-527312dd65f5'],['Hot Cappuccino','Rich espresso with velvety steamed milk foam.','photo-1572442388796-11668a67e53d'],['Watermelon Cooler','Refreshing watermelon juice with a hint of lime.','photo-1563227812-0ea4c22e6cc8']],
  'mocktails': [['Strawberry Mojito','Strawberries, mint, lime, and sparkling soda.','photo-1513558161293-cdaf765ed2fd'],['Passion Fruit Cooler','Tropical passion fruit with citrus fizz.','photo-1536935338788-846bb9981813'],['Cucumber Mint Spritz','Cool cucumber and mint with a light sparkle.','photo-1551538827-9c037cb4f32a'],['Apple Ginger Fizz','Crisp apple with warming ginger and soda.','photo-1544145945-f90425340c7e']],
  'appetizers': [['Peri Peri Wings','Crispy wings tossed in fiery peri peri glaze.','photo-1608039755401-742074f0548d'],['Mozzarella Sticks','Golden fried mozzarella with marinara dip.','photo-1548340748-6d2b7d7da280'],['Thai Fish Cakes','Aromatic fish cakes with sweet chili sauce.','photo-1563379926898-05f4575a45d8'],['Stuffed Mushrooms','Baked mushrooms filled with herbed cheese.','photo-1504674900247-0877df9cc836']],
  'traditional': [['Chicken Handi','Creamy boneless chicken handi with mild spices.','photo-1631452180519-c014fe946bc7'],['Beef Nihari','Slow-cooked beef nihari with rich traditional gravy.','photo-1545247181-516773cae754'],['Mix Sabzi','Seasonal vegetables cooked in desi masala.','photo-1512621776951-a57141f2eefd'],['Chicken Biryani','Fragrant basmati rice layered with spiced chicken.','photo-1563379091339-03b21ab4a4f8']],
  'mandi-special': [['Chicken Mandi','Aromatic Yemeni rice with tender spiced chicken.','photo-1633945274405-b6c8069047b0'],['Mutton Mandi','Slow-cooked mutton over fragrant mandi rice.','photo-1545247181-516773cae754'],['Mix Mandi Platter','Chicken and mutton mandi with house sauces.','photo-1563379091339-03b21ab4a4f8'],['Spicy Chicken Mandi','Mandi rice with extra-spiced grilled chicken.','photo-1599487488170-d11ec9c172f0']],
  'naan': [['Garlic Naan','Fresh naan brushed with garlic butter.','photo-1600628421055-4d30de868b8f'],['Roghni Naan','Soft naan topped with sesame and milk wash.','photo-1628840042765-356cda07504e'],['Cheese Naan','Naan stuffed with melted cheese blend.','photo-1600628421055-4d30de868b8f'],['Kalwanji Naan','Traditional naan sprinkled with kalonji seeds.','photo-1628840042765-356cda07504e']],
  'pan-asian': [['Kung Pao Chicken','Wok-tossed chicken with peanuts and chilies.','photo-1525755662778-989d0524087e'],['Thai Basil Beef','Stir-fried beef with Thai basil and chili.','photo-1562565652-a0d8f0c59eb4'],['Crispy Honey Chili Prawns','Crispy prawns in sweet honey chili glaze.','photo-1625943553852-781c6dd46faa'],['Chicken Dim Sum','Steamed dumplings served with soy chili dip.','photo-1496116218417-1a781b1c416c']],
  'pasta-noodles-rice': [['Fettuccine Alfredo','Creamy Alfredo sauce over fresh fettuccine.','photo-1645112411341-6c4fd023714a'],['Spicy Schezwan Noodles','Wok noodles tossed in spicy Schezwan sauce.','photo-1585032226651-759b368d7246'],['Chicken Fried Rice','Classic fried rice with chicken and vegetables.','photo-1603133872878-684f208fb84b'],['Penne Arrabbiata','Penne in a bold spicy tomato sauce.','photo-1563379926898-05f4575a45d8']],
  'bbq-platter': [['Family BBQ Platter','A generous mix of grilled favorites for sharing.','photo-1555939594-58d7cb561ad1'],['Chicken BBQ Platter','Assorted chicken BBQ cuts with dips.','photo-1599487488170-d11ec9c172f0'],['Mixed Grill Platter','Chicken, beef, and kebab selection from the grill.','photo-1529193591184-b1d58069ecdd'],['Premium BBQ Feast','Premium selection of our best grilled items.','photo-1555939594-58d7cb561ad1']],
  'chicken-bbq': [['Chicken Malai Boti','Creamy marinated chicken boti, charcoal grilled.','photo-1599487488170-d11ec9c172f0'],['Chicken Tikka Leg','Classic spiced tikka leg, smoky and juicy.','photo-1628294895950-9805252327bc'],['Chicken Seekh Kebab','Minced chicken seekh kebab with herbs.','photo-1603360946369-dc9bb6258143'],['Chicken Reshmi Kebab','Soft, creamy reshmi kebab grilled to perfection.','photo-1599487488170-d11ec9c172f0']],
  'mutton-bbq': [['Mutton Chops','Tender mutton chops marinated and grilled.','photo-1544025162-d76694265947'],['Mutton Seekh Kebab','Spiced minced mutton seekh from the grill.','photo-1603360946369-dc9bb6258143'],['Mutton Boti','Juicy mutton boti with traditional spices.','photo-1529193591184-b1d58069ecdd'],['Mutton Ribs','Slow-grilled mutton ribs with smoky flavor.','photo-1544025162-d76694265947']],
  'beef-bbq': [['Beef Seekh Kebab','Classic beef seekh kebab, charcoal grilled.','photo-1603360946369-dc9bb6258143'],['Beef Bihari Boti','Tender bihari-spiced beef boti.','photo-1529193591184-b1d58069ecdd'],['Beef Chapli Kebab','Peshawari-style chapli kebab with herbs.','photo-1599487488170-d11ec9c172f0'],['Beef Tikka','Smoky beef tikka cubes with bold spices.','photo-1555939594-58d7cb561ad1']],
  'seafood-bbq': [['Grilled Prawns','Jumbo prawns grilled with lemon herb butter.','photo-1625943553852-781c6dd46faa'],['Fish Tikka','Chargrilled fish tikka with desi spices.','photo-1519708227418-c8fd9a32b7a2'],['Grilled Pomfret','Whole pomfret marinated and grilled.','photo-1467003909585-2f8a72700288'],['Spicy Calamari Grill','Tender calamari with spicy grill marinade.','photo-1599487488170-d11ec9c172f0']],
  'steaks': [['Pepper Steak','Grilled steak with cracked pepper sauce.','photo-1600891964092-4316c288032e'],['Mushroom Sauce Steak','Tender steak topped with creamy mushroom sauce.','photo-1558030006-450675393462'],['Tarragon Chicken Steak','Grilled chicken steak with tarragon cream.','photo-1432139509613-5c4255815697'],['BBQ Glazed Steak','Steak finished with smoky BBQ glaze.','photo-1600891964092-4316c288032e']],
  'burgers-sandwiches': [['Classic Beef Burger','Juicy beef patty with fresh toppings.','photo-1568901346375-23c9450c58cd'],['Grilled Chicken Sandwich','Grilled chicken with lettuce and house sauce.','photo-1553909489-cd47e0907980'],['Zinger Burger','Crispy spicy chicken fillet burger.','photo-1606755962773-d324e0a13086'],['Club Sandwich','Triple-layer club with chicken, egg, and fries.','photo-1528735602780-2552fd46c7af']],
  'desserts': [['Molten Lava Cake','Warm chocolate cake with a gooey center.','photo-1624353365286-3f8d62daad51'],['Kunafa','Crispy kunafa with cream and sweet syrup.','photo-1571167530149-c1105da4c2c7'],['Cheesecake Slice','Creamy cheesecake with berry compote.','photo-1533134242443-d4fd215305ad'],['Brownie Sundae','Fudgy brownie with ice cream and chocolate sauce.','photo-1563805042-7684c019e1cb']],
  'soups': [['Hot & Sour Soup','Classic hot and sour soup with chicken.','photo-1547592166-23ac45744acd'],['Chicken Corn Soup','Comforting chicken and sweet corn soup.','photo-1604152135912-04a022e23696'],['Cream of Mushroom','Rich creamy mushroom soup with herbs.','photo-1476718406336-bb5a9690ee2a'],['Thai Tom Yum','Spicy-sour Thai soup with aromatic herbs.','photo-1569562211093-4ed0d0758f12']],
  'salads': [['Caesar Salad','Crisp romaine, parmesan, croutons, Caesar dressing.','photo-1550304943-4f24f54ddde9'],['Greek Salad','Tomatoes, olives, cucumber, feta, olive oil.','photo-1540189549336-e6e99c3679fe'],['Chicken Garden Salad','Grilled chicken over fresh garden greens.','photo-1512621776951-a57141f2eefd'],['Coleslaw','Creamy crunchy coleslaw, a perfect side.','photo-1625938145312-c3d1d2f3e0a1']],
  'around-the-world': [['Italian Margherita Flatbread','Tomato, basil, and mozzarella flatbread.','photo-1604068549290-dea0e4a305ca'],['Mexican Chicken Tacos','Soft tacos with spiced chicken and salsa.','photo-1551504734-5ee1c4a1479b'],['Turkish Adana Wrap','Spiced adana kebab wrapped with fresh salad.','photo-1529006557810-274b9b2fc783'],['Thai Green Curry','Aromatic green curry with coconut milk.','photo-1455619452474-d2be8b1e70cd']]
};

const countByCat = {};
for (const p of productDefs) countByCat[p.slug] = (countByCat[p.slug]||0)+1;
for (const [slug, extras] of Object.entries(extraByCat)) {
  const have = countByCat[slug] || 0;
  for (let i = have; i < 8 && (i-have) < extras.length; i++) {
    const [name, desc, photo] = extras[i-have];
    productDefs.push(P(name, slug, 450, 1800, desc, img(photo), i < have + 2 ? { popular: i===have } : {}));
  }
}

async function run() {
  await connectDB();
  console.log('Seeding...');

  await Promise.all([
    Product.deleteMany({}),
    Category.deleteMany({}),
    Coupon.deleteMany({})
  ]);

  const catDocs = await Category.insertMany(categories);
  const bySlug = Object.fromEntries(catDocs.map(c => [c.slug, c._id]));

  const products = productDefs.map((p) => {
    const catId = bySlug[p.slug] || bySlug[categories[0][1]];
    const { slug, ...rest } = p;
    return { ...rest, category: catId };
  });
  await Product.insertMany(products);

  await Coupon.create([
    { code: 'GROVE10', type: 'percent', value: 10, minOrder: 1500, active: true },
    { code: 'WELCOME200', type: 'fixed', value: 200, minOrder: 1000, active: true }
  ]);

  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME || 'Admin';
  if (!email || !password) {
    console.warn('ADMIN_EMAIL/ADMIN_PASSWORD not set. Skipping admin creation. Set them in .env and re-run seed.');
  } else {
    await Admin.deleteMany({ email: email.toLowerCase() });
    await Admin.create({ name, email, password });
    console.log(`Admin created: ${email}`);
  }

  console.log(`Seeded  categories,  products (at least 8 per category).`);
  await mongoose.disconnect();
}

run().catch((e) => { console.error(e); process.exit(1); });
