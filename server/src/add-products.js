import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import Category from './models/Category.js';
import Product from './models/Product.js';

const img = (q) => `https://images.unsplash.com/${q}?auto=format&fit=crop&w=900&q=80`;
const price = (min, max) => Math.round((Math.floor(Math.random() * (max - min + 1)) + min) / 10) * 10;

const extras = {
  beverages: [
    ['Mint Lemonade', 'Fresh mint and lemon over crushed ice.', 'photo-1523677011781-c91d1bbe2f9e'],
    ['Mango Lassi', 'Creamy mango yogurt blend, chilled and smooth.', 'photo-1527661591475-527312dd65f5'],
    ['Hot Cappuccino', 'Rich espresso with velvety steamed milk foam.', 'photo-1572442388796-11668a67e53d'],
    ['Watermelon Cooler', 'Refreshing watermelon juice with a hint of lime.', 'photo-1563227812-0ea4c22e6cc8'],
    ['Iced Americano', 'Bold chilled espresso over ice.', 'photo-1517701550927-30cf4ba1dba5'],
    ['Strawberry Shake', 'Creamy strawberry milkshake topped with froth.', 'photo-1579954115545-a95591f28bfc'],
    ['Peach Iced Tea', 'Brewed tea infused with peach and ice.', 'photo-1556679343-c7306c1976bc']
  ],
  mocktails: [
    ['Strawberry Mojito', 'Strawberries, mint, lime, and sparkling soda.', 'photo-1513558161293-cdaf765ed2fd'],
    ['Passion Fruit Cooler', 'Tropical passion fruit with citrus fizz.', 'photo-1536935338788-846bb9981813'],
    ['Cucumber Mint Spritz', 'Cool cucumber and mint with a light sparkle.', 'photo-1551538827-9c037cb4f32a'],
    ['Apple Ginger Fizz', 'Crisp apple with warming ginger and soda.', 'photo-1544145945-f90425340c7e'],
    ['Lychee Breeze', 'Sweet lychee with citrus and soda.', 'photo-1560512823-829485b8bf24'],
    ['Watermelon Mojito', 'Fresh watermelon, mint, and lime.', 'photo-1563227812-0ea4c22e6cc8'],
    ['Sunset Citrus Cooler', 'Orange and grapefruit citrus blend.', 'photo-1497534446932-c925b458314e']
  ],
  appetizers: [
    ['Peri Peri Wings', 'Crispy wings tossed in fiery peri peri glaze.', 'photo-1608039755401-742074f0548d'],
    ['Mozzarella Sticks', 'Golden fried mozzarella with marinara dip.', 'photo-1548340748-6d2b7d7da280'],
    ['Thai Fish Cakes', 'Aromatic fish cakes with sweet chili sauce.', 'photo-1563379926898-05f4575a45d8'],
    ['Stuffed Mushrooms', 'Baked mushrooms filled with herbed cheese.', 'photo-1504674900247-0877df9cc836'],
    ['Chicken Nachos', 'Loaded nachos with chicken, cheese, and salsa.', 'photo-1513456852971-30c0b8199d4d'],
    ['Onion Rings', 'Crispy golden onion rings with dip.', 'photo-1639024471283-03518883512d'],
    ['Garlic Bread Supreme', 'Toasted garlic bread with herbs and cheese.', 'photo-1619535860434-ba1d8fa12536']
  ],
  traditional: [
    ['Chicken Handi', 'Creamy boneless chicken handi with mild spices.', 'photo-1631452180519-c014fe946bc7'],
    ['Beef Nihari', 'Slow-cooked beef nihari with rich traditional gravy.', 'photo-1545247181-516773cae754'],
    ['Mix Sabzi', 'Seasonal vegetables cooked in desi masala.', 'photo-1512621776951-a57141f2eefd'],
    ['Chicken Biryani', 'Fragrant basmati rice layered with spiced chicken.', 'photo-1563379091339-03b21ab4a4f8'],
    ['Mutton Karahi', 'Mutton karahi with tomato, ginger, and chilies.', 'photo-1545247181-516773cae754'],
    ['Chicken Haleem', 'Slow-cooked haleem with tender chicken and spices.', 'photo-1631452180519-c014fe946bc7'],
    ['Daal Mash', 'Creamy daal mash finished with desi tarka.', 'photo-1546833999-b9f581a1996d']
  ],
  'mandi-special': [
    ['Chicken Mandi', 'Aromatic Yemeni rice with tender spiced chicken.', 'photo-1633945274405-b6c8069047b0'],
    ['Mutton Mandi', 'Slow-cooked mutton over fragrant mandi rice.', 'photo-1545247181-516773cae754'],
    ['Mix Mandi Platter', 'Chicken and mutton mandi with house sauces.', 'photo-1563379091339-03b21ab4a4f8'],
    ['Spicy Chicken Mandi', 'Mandi rice with extra-spiced grilled chicken.', 'photo-1599487488170-d11ec9c172f0'],
    ['Mandi Lamb Shank', 'Tender lamb shank served on mandi rice.', 'photo-1544025162-d76694265947'],
    ['BBQ Mandi', 'Grilled BBQ assortment over mandi rice.', 'photo-1555939594-58d7cb561ad1'],
    ['Special Mandi Feast', 'House special mandi with mixed meats.', 'photo-1633945274405-b6c8069047b0']
  ],
  naan: [
    ['Garlic Naan', 'Fresh naan brushed with garlic butter.', 'photo-1600628421055-4d30de868b8f'],
    ['Roghni Naan', 'Soft naan topped with sesame and milk wash.', 'photo-1628840042765-356cda07504e'],
    ['Cheese Naan', 'Naan stuffed with melted cheese blend.', 'photo-1600628421055-4d30de868b8f'],
    ['Kalwanji Naan', 'Traditional naan sprinkled with kalonji seeds.', 'photo-1628840042765-356cda07504e'],
    ['Peshawari Naan', 'Sweet stuffed naan with nuts and raisins.', 'photo-1600628421055-4d30de868b8f'],
    ['Tandoori Roti', 'Whole wheat roti baked in tandoor.', 'photo-1628840042765-356cda07504e'],
    ['Butter Naan', 'Soft naan finished with butter.', 'photo-1600628421055-4d30de868b8f']
  ],
  'pan-asian': [
    ['Kung Pao Chicken', 'Wok-tossed chicken with peanuts and chilies.', 'photo-1525755662778-989d0524087e'],
    ['Thai Basil Beef', 'Stir-fried beef with Thai basil and chili.', 'photo-1562565652-a0d8f0c59eb4'],
    ['Crispy Honey Chili Prawns', 'Crispy prawns in sweet honey chili glaze.', 'photo-1625943553852-781c6dd46faa'],
    ['Chicken Dim Sum', 'Steamed dumplings served with soy chili dip.', 'photo-1496116218417-1a781b1c416c'],
    ['Sweet & Sour Chicken', 'Classic sweet and sour chicken with peppers.', 'photo-1525755662778-989d0524087e'],
    ['Beef Chow Mein', 'Stir-fried noodles with beef and vegetables.', 'photo-1585032226651-759b368d7246'],
    ['Thai Red Curry', 'Aromatic red curry with coconut milk.', 'photo-1455619452474-d2be8b1e70cd']
  ],
  'pasta-noodles-rice': [
    ['Fettuccine Alfredo', 'Creamy Alfredo sauce over fresh fettuccine.', 'photo-1645112411341-6c4fd023714a'],
    ['Spicy Schezwan Noodles', 'Wok noodles tossed in spicy Schezwan sauce.', 'photo-1585032226651-759b368d7246'],
    ['Chicken Fried Rice', 'Classic fried rice with chicken and vegetables.', 'photo-1603133872878-684f208fb84b'],
    ['Penne Arrabbiata', 'Penne in a bold spicy tomato sauce.', 'photo-1563379926898-05f4575a45d8'],
    ['Lasagna', 'Layered lasagna with rich meat sauce and cheese.', 'photo-1619895092538-128341789043'],
    ['Garlic Butter Prawns Pasta', 'Pasta tossed with garlic butter prawns.', 'photo-1621996346565-e3dbc646d9a9'],
    ['Egg Fried Rice', 'Wok-fried rice with egg and spring onions.', 'photo-1603133872878-684f208fb84b']
  ],
  'bbq-platter': [
    ['Family BBQ Platter', 'A generous mix of grilled favorites for sharing.', 'photo-1555939594-58d7cb561ad1'],
    ['Chicken BBQ Platter', 'Assorted chicken BBQ cuts with dips.', 'photo-1599487488170-d11ec9c172f0'],
    ['Mixed Grill Platter', 'Chicken, beef, and kebab selection from the grill.', 'photo-1529193591184-b1d58069ecdd'],
    ['Premium BBQ Feast', 'Premium selection of our best grilled items.', 'photo-1555939594-58d7cb561ad1'],
    ['Seekh Kebab Platter', 'Assorted seekh kebabs with naan and chutney.', 'photo-1603360946369-dc9bb6258143'],
    ['Tikka Platter', 'Chicken and beef tikka platter.', 'photo-1599487488170-d11ec9c172f0'],
    ['Chef Special BBQ', 'Chef’s selection of signature BBQ items.', 'photo-1529193591184-b1d58069ecdd']
  ],
  'chicken-bbq': [
    ['Chicken Malai Boti', 'Creamy marinated chicken boti, charcoal grilled.', 'photo-1599487488170-d11ec9c172f0'],
    ['Chicken Tikka Leg', 'Classic spiced tikka leg, smoky and juicy.', 'photo-1628294895950-9805252327bc'],
    ['Chicken Seekh Kebab', 'Minced chicken seekh kebab with herbs.', 'photo-1603360946369-dc9bb6258143'],
    ['Chicken Reshmi Kebab', 'Soft, creamy reshmi kebab grilled to perfection.', 'photo-1599487488170-d11ec9c172f0'],
    ['Chicken Kastoori Boti', 'Fenugreek-marinated chicken boti.', 'photo-1599487488170-d11ec9c172f0'],
    ['Chicken Green Tikka', 'Herb and chili marinated green tikka.', 'photo-1628294895950-9805252327bc'],
    ['Chicken Behari Boti', 'Behari-spiced tender chicken boti.', 'photo-1603360946369-dc9bb6258143']
  ],
  'mutton-bbq': [
    ['Mutton Chops', 'Tender mutton chops marinated and grilled.', 'photo-1544025162-d76694265947'],
    ['Mutton Seekh Kebab', 'Spiced minced mutton seekh from the grill.', 'photo-1603360946369-dc9bb6258143'],
    ['Mutton Boti', 'Juicy mutton boti with traditional spices.', 'photo-1529193591184-b1d58069ecdd'],
    ['Mutton Ribs', 'Slow-grilled mutton ribs with smoky flavor.', 'photo-1544025162-d76694265947'],
    ['Mutton Namkeen Boti', 'Salt-pepper mutton boti, simple and tender.', 'photo-1529193591184-b1d58069ecdd'],
    ['Mutton Kastoori Chops', 'Mutton chops with kastoori marinade.', 'photo-1544025162-d76694265947'],
    ['Mutton Tikka', 'Classic mutton tikka with bold spices.', 'photo-1603360946369-dc9bb6258143']
  ],
  'beef-bbq': [
    ['Beef Seekh Kebab', 'Classic beef seekh kebab, charcoal grilled.', 'photo-1603360946369-dc9bb6258143'],
    ['Beef Bihari Boti', 'Tender bihari-spiced beef boti.', 'photo-1529193591184-b1d58069ecdd'],
    ['Beef Chapli Kebab', 'Peshawari-style chapli kebab with herbs.', 'photo-1599487488170-d11ec9c172f0'],
    ['Beef Tikka', 'Smoky beef tikka cubes with bold spices.', 'photo-1555939594-58d7cb561ad1'],
    ['Beef Dhaga Kebab', 'Juicy dhaga kebab grilled over charcoal.', 'photo-1603360946369-dc9bb6258143'],
    ['Beef Gola Kebab', 'Soft melt-in-mouth gola kebab.', 'photo-1529193591184-b1d58069ecdd'],
    ['Beef Namkeen Boti', 'Simple salt-pepper beef boti.', 'photo-1555939594-58d7cb561ad1']
  ],
  'seafood-bbq': [
    ['Grilled Prawns', 'Jumbo prawns grilled with lemon herb butter.', 'photo-1625943553852-781c6dd46faa'],
    ['Fish Tikka', 'Chargrilled fish tikka with desi spices.', 'photo-1519708227418-c8fd9a32b7a2'],
    ['Grilled Pomfret', 'Whole pomfret marinated and grilled.', 'photo-1467003909585-2f8a72700288'],
    ['Spicy Calamari Grill', 'Tender calamari with spicy grill marinade.', 'photo-1599487488170-d11ec9c172f0'],
    ['Lemon Garlic Fish', 'Grilled fish with lemon garlic glaze.', 'photo-1519708227418-c8fd9a32b7a2'],
    ['BBQ Prawn Skewers', 'Prawn skewers with smoky BBQ seasoning.', 'photo-1625943553852-781c6dd46faa'],
    ['Grilled Salmon', 'Salmon fillet grilled with herbs.', 'photo-1467003909585-2f8a72700288']
  ],
  steaks: [
    ['Pepper Steak', 'Grilled steak with cracked pepper sauce.', 'photo-1600891964092-4316c288032e'],
    ['Mushroom Sauce Steak', 'Tender steak topped with creamy mushroom sauce.', 'photo-1558030006-450675393462'],
    ['Tarragon Chicken Steak', 'Grilled chicken steak with tarragon cream.', 'photo-1432139509613-5c4255815697'],
    ['BBQ Glazed Steak', 'Steak finished with smoky BBQ glaze.', 'photo-1600891964092-4316c288032e'],
    ['Moroccan Chicken Steak', 'Spiced Moroccan-style chicken steak.', 'photo-1432139509613-5c4255815697'],
    ['Beef Fillet Steak', 'Premium beef fillet cooked to perfection.', 'photo-1558030006-450675393462'],
    ['Cafe de Paris Steak', 'Steak with rich cafe de Paris butter.', 'photo-1600891964092-4316c288032e']
  ],
  'burgers-sandwiches': [
    ['Classic Beef Burger', 'Juicy beef patty with fresh toppings.', 'photo-1568901346375-23c9450c58cd'],
    ['Grilled Chicken Sandwich', 'Grilled chicken with lettuce and house sauce.', 'photo-1553909489-cd47e0907980'],
    ['Zinger Burger', 'Crispy spicy chicken fillet burger.', 'photo-1606755962773-d324e0a13086'],
    ['Club Sandwich', 'Triple-layer club with chicken, egg, and fries.', 'photo-1528735602780-2552fd46c7af'],
    ['Smash Burger', 'Double smashed beef patty with cheese.', 'photo-1550547660-d9450f859349'],
    ['Mushroom Swiss Burger', 'Beef burger with mushroom and swiss cheese.', 'photo-1572802419224-296b0aeee0d9'],
    ['Crispy Fish Burger', 'Crispy fish fillet with tartar sauce.', 'photo-1594212699903-ec8a3eca50f5']
  ],
  desserts: [
    ['Molten Lava Cake', 'Warm chocolate cake with a gooey center.', 'photo-1624353365286-3f8d62daad51'],
    ['Kunafa', 'Crispy kunafa with cream and sweet syrup.', 'photo-1571167530149-c1105da4c2c7'],
    ['Cheesecake Slice', 'Creamy cheesecake with berry compote.', 'photo-1533134242443-d4fd215305ad'],
    ['Brownie Sundae', 'Fudgy brownie with ice cream and chocolate sauce.', 'photo-1563805042-7684c019e1cb'],
    ['Gulab Jamun', 'Soft gulab jamun in warm sugar syrup.', 'photo-1666190094762-2e8a7e1a8b1e'],
    ['Ice Cream Trio', 'Three scoops of premium ice cream.', 'photo-1563805042-7684c019e1cb'],
    ['Tiramisu', 'Classic Italian tiramisu with cocoa.', 'photo-1571877227200-a0d98ea607e9']
  ],
  soups: [
    ['Hot & Sour Soup', 'Classic hot and sour soup with chicken.', 'photo-1547592166-23ac45744acd'],
    ['Chicken Corn Soup', 'Comforting chicken and sweet corn soup.', 'photo-1604152135912-04a022e23696'],
    ['Cream of Mushroom', 'Rich creamy mushroom soup with herbs.', 'photo-1476718406336-bb5a9690ee2a'],
    ['Thai Tom Yum', 'Spicy-sour Thai soup with aromatic herbs.', 'photo-1569562211093-4ed0d0758f12'],
    ['Lentil Soup', 'Warm lentil soup with a hint of lemon.', 'photo-1547592166-23ac45744acd'],
    ['Chicken Clear Soup', 'Light clear chicken soup with vegetables.', 'photo-1604152135912-04a022e23696'],
    ['Roasted Tomato Soup', 'Roasted tomato soup with basil.', 'photo-1547592166-23ac45744acd']
  ],
  salads: [
    ['Caesar Salad', 'Crisp romaine, parmesan, croutons, Caesar dressing.', 'photo-1550304943-4f24f54ddde9'],
    ['Greek Salad', 'Tomatoes, olives, cucumber, feta, olive oil.', 'photo-1540189549336-e6e99c3679fe'],
    ['Chicken Garden Salad', 'Grilled chicken over fresh garden greens.', 'photo-1512621776951-a57141f2eefd'],
    ['Coleslaw', 'Creamy crunchy coleslaw, a perfect side.', 'photo-1625938145312-c3d1d2f3e0a1'],
    ['Russian Salad', 'Classic creamy Russian salad.', 'photo-1540189549336-e6e99c3679fe'],
    ['Quinoa Salad', 'Quinoa with fresh veggies and citrus dressing.', 'photo-1512621776951-a57141f2eefd'],
    ['Fattoush Salad', 'Levantine salad with crispy bread and sumac.', 'photo-1540189549336-e6e99c3679fe']
  ],
  'around-the-world': [
    ['Italian Margherita Flatbread', 'Tomato, basil, and mozzarella flatbread.', 'photo-1604068549290-dea0e4a305ca'],
    ['Mexican Chicken Tacos', 'Soft tacos with spiced chicken and salsa.', 'photo-1551504734-5ee1c4a1479b'],
    ['Turkish Adana Wrap', 'Spiced adana kebab wrapped with fresh salad.', 'photo-1529006557810-274b9b2fc783'],
    ['Thai Green Curry', 'Aromatic green curry with coconut milk.', 'photo-1455619452474-d2be8b1e70cd'],
    ['Moroccan Tagine', 'Slow-cooked tagine with warm spices.', 'photo-1511690743698-d9d85f2fbf38'],
    ['American BBQ Ribs', 'Smoky BBQ ribs with house sauce.', 'photo-1544025162-d76694265947'],
    ['Japanese Teriyaki Bowl', 'Teriyaki chicken with rice and veggies.', 'photo-1546069901-ba9599a7e63c']
  ]
};

async function run() {
  await connectDB();
  const cats = await Category.find({}).lean();
  let added = 0;
  for (const cat of cats) {
    const nonPopularCount = await Product.countDocuments({ category: cat._id, popular: { $ne: true } });
    const need = Math.max(0, 7 - nonPopularCount);
    if (need === 0) {
      console.log(`${cat.name}: already has ${nonPopularCount} non-popular products`);
      continue;
    }
    const pool = extras[cat.slug] || extras[(cat.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-')] || [];
    const toAdd = [];
    for (let i = 0; i < need; i++) {
      const src = pool[i % Math.max(1, pool.length)] || [`${cat.name} Special ${i + 1}`, `Delicious ${cat.name} item prepared fresh.`, 'photo-1504674900247-0877df9cc836'];
      toAdd.push({
        name: src[0] + (i >= pool.length ? ` ${Math.floor(i / pool.length) + 1}` : ''),
        description: src[1],
        price: price(450, 1800),
        image: img(src[2]),
        category: cat._id,
        popular: false,
        newArrival: false,
        available: true
      });
    }
    if (toAdd.length) {
      await Product.insertMany(toAdd);
      added += toAdd.length;
      console.log(`${cat.name}: added ${toAdd.length} non-popular (had ${nonPopularCount})`);
    }
  }
  console.log(`Done. Added ${added} products.`);
  await mongoose.disconnect();
}

run().catch((e) => { console.error(e); process.exit(1); });
