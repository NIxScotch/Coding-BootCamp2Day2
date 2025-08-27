import React, { useMemo, useState, createContext, useContext } from 'react';
import { View, Text, Image, ScrollView, TextInput, TouchableOpacity, Linking, StyleSheet, Platform } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { registerRootComponent } from 'expo';

// ------------------------------
// SweetBite Bakery
// ------------------------------
const PHONE = '09123456789';
const FACEBOOK_URL = 'https://facebook.com/sweetbite';
const ADDRESS = 'Poblacion, Butuan City';

// ------------------------------
// Catalog
// ------------------------------
const CATEGORIES = ['All', 'Cakes', 'Breads', 'Pastries', 'Drinks'] as const;
type Category = typeof CATEGORIES[number];

type Product = {
  id: number;
  name: string;
  price: number;
  img: string;
  category: Category;
  featured?: boolean;
};

const PRODUCTS: Product[] = [
  { id: 1, name: 'Chocolate Celebration Cake', price: 350, img: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476e?q=80&w=800', category: 'Cakes', featured: true },
  { id: 2, name: 'Red Velvet Cake', price: 420, img: 'https://images.unsplash.com/photo-1606313564436-5a5e672ff7df?q=80&w=800', category: 'Cakes', featured: true },
  { id: 3, name: 'Banana Bread', price: 120, img: 'https://images.unsplash.com/photo-1608198093002-ad4e005484ec?q=80&w=800', category: 'Breads' },
  { id: 4, name: 'Cheesy Ensaymada', price: 40, img: 'https://images.unsplash.com/photo-1604079628040-94302b1e610a?q=80&w=800', category: 'Breads' },
  { id: 5, name: 'Blueberry Cupcake', price: 30, img: 'https://images.unsplash.com/photo-1486427944299-d1955d23e34d?q=80&w=800', category: 'Pastries' },
  { id: 6, name: 'Chocolate Chip Cookies (6 pcs)', price: 90, img: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?q=80&w=800', category: 'Pastries' },
  { id: 7, name: 'Iced Coffee', price: 70, img: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?q=80&w=800', category: 'Drinks' },
  { id: 8, name: 'Milk Tea (Classic)', price: 85, img: 'https://images.unsplash.com/photo-1604908554007-076fef9a4131?q=80&w=800', category: 'Drinks' },
];

const currency = (n: number) => `₱${n.toLocaleString('en-PH')}`;

// ------------------------------
// Cart Context
// ------------------------------
type CartItem = { product: Product; qty: number };
type CartContextType = {
  cart: CartItem[];
  addToCart: (p: Product) => void;
  removeFromCart: (id: number) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextType | null>(null);
const useCart = () => useContext(CartContext)!;

// ------------------------------
// Reusable UI
// ------------------------------
const Button = ({ label, onPress }: { label: string; onPress: () => void }) => (
  <TouchableOpacity onPress={onPress} style={styles.button}>
    <Text style={styles.buttonText}>{label}</Text>
  </TouchableOpacity>
);

const Chip = ({ label, active, onPress }: { label: string; active?: boolean; onPress: () => void }) => (
  <TouchableOpacity onPress={onPress} style={[styles.chip, active && styles.chipActive]}>
    <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
  </TouchableOpacity>
);

const ProductCard = ({ p, onAdd }: { p: Product; onAdd: (p: Product) => void }) => (
  <View style={styles.card}>
    <Image source={{ uri: p.img }} style={styles.cardImage} />
    <View style={{ padding: 12 }}>
      <Text style={styles.cardTitle}>{p.name}</Text>
      <Text style={styles.cardPrice}>{currency(p.price)}</Text>
      <Button label="Add to Cart" onPress={() => onAdd(p)} />
    </View>
  </View>
);

// ------------------------------
// Utils: Call/SMS/Facebook/Maps
// ------------------------------
const callUs = () => Linking.openURL(`tel:${PHONE}`);
const smsOrder = (msg: string) => Linking.openURL(`sms:${PHONE}?body=${encodeURIComponent(msg)}`);
const openFacebook = () => Linking.openURL(FACEBOOK_URL);
const openMaps = () => {
  const q = encodeURIComponent(ADDRESS);
  const url = Platform.select({ ios: `http://maps.apple.com/?q=${q}`, android: `geo:0,0?q=${q}`, default: `https://www.google.com/maps/search/?api=1&query=${q}` });
  if (url) Linking.openURL(url);
};

// ------------------------------
// Screens
// ------------------------------
function HomeScreen() {
  const featured = PRODUCTS.filter((p) => p.featured);
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>🍰 SweetBite Bakery</Text>
      <Text style={styles.subtitle}>Fresh, affordable cakes, breads, and pastries every day.</Text>

      <View style={{ height: 16 }} />
      <Text style={styles.sectionTitle}>Featured</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }}>
        {featured.map((p) => (
          <View key={p.id} style={styles.featuredCard}>
            <Image source={{ uri: p.img }} style={styles.featuredImage} />
            <Text style={styles.featuredName}>{p.name}</Text>
            <Text style={styles.featuredPrice}>{currency(p.price)}</Text>
          </View>
        ))}
      </ScrollView>

      <View style={{ height: 20 }} />
      <Text style={styles.sectionTitle}>Quick Actions</Text>
      <View style={styles.row}>
        <Button label="Call Us" onPress={callUs} />
        <Button label="Facebook" onPress={openFacebook} />
        <Button label="Find Us" onPress={openMaps} />
      </View>
    </ScrollView>
  );
}

function MenuScreen() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Category>('All');
  const { addToCart } = useCart();

  const list = useMemo(() => {
    const base = category === 'All' ? PRODUCTS : PRODUCTS.filter((p) => p.category === category);
    if (!query.trim()) return base;
    const q = query.toLowerCase();
    return base.filter((p) => p.name.toLowerCase().includes(q));
  }, [query, category]);

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.searchBar}>
        <TextInput placeholder="Search cakes, breads, pastries..." value={query} onChangeText={setQuery} style={styles.input} />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ paddingHorizontal: 12 }}>
        {CATEGORIES.map((c) => (
          <Chip key={c} label={c} active={c === category} onPress={() => setCategory(c)} />
        ))}
      </ScrollView>

      <ScrollView contentContainerStyle={{ padding: 12 }}>
        {list.map((p) => (
          <ProductCard key={p.id} p={p} onAdd={addToCart} />
        ))}
        {list.length === 0 && (
          <View style={{ padding: 24, alignItems: 'center' }}>
            <Text>No items found. Try a different search.</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function CartScreen() {
  const { cart, removeFromCart, clearCart } = useCart();

  const total = cart.reduce((s, i) => s + i.product.price * i.qty, 0);

  const handleCheckout = () => {
    const body =
      `Hello SweetBite! I want to order:\n` +
      cart.map((i) => `• ${i.product.name} x${i.qty} - ${currency(i.product.price * i.qty)}`).join('\n') +
      `\n\nTotal: ${currency(total)}\n\nPickup/Delivery: (please specify)\nName:`;
    smsOrder(body);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>🛒 Your Cart</Text>
      {cart.length === 0 ? (
        <Text style={{ marginTop: 20 }}>Your cart is empty.</Text>
      ) : (
        <>
          {cart.map((item, idx) => (
            <View key={idx} style={styles.cartItem}>
              <Image source={{ uri: item.product.img }} style={{ width: 60, height: 60, borderRadius: 8 }} />
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={{ fontWeight: '600' }}>{item.product.name}</Text>
                <Text>{currency(item.product.price)} x {item.qty}</Text>
              </View>
              <TouchableOpacity onPress={() => removeFromCart(item.product.id)}>
                <Text style={{ color: 'red', fontWeight: '700' }}>Remove</Text>
              </TouchableOpacity>
            </View>
          ))}

          <Text style={{ fontSize: 18, fontWeight: '700', marginVertical: 12 }}>Total: {currency(total)}</Text>
          <View style={styles.row}>
            <Button label="Checkout (SMS)" onPress={handleCheckout} />
            <Button label="Clear Cart" onPress={clearCart} />
          </View>
        </>
      )}
    </ScrollView>
  );
}

function AboutScreen() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>About SweetBite</Text>
      <Text style={styles.paragraph}>
        SweetBite Bakery is dedicated to serving fresh, affordable, and delicious pastries for students,
        families, and offices. Our mission is to bring joy in every bite and to be your go-to shop for
        birthdays, meetings, and everyday treats.
      </Text>
      <Text style={styles.paragraph}>
        We partner with local suppliers for ingredients and packaging, and we keep our menu simple so we can
        bake fresh daily. Follow us on Facebook for promos and seasonal specials!
      </Text>
    </ScrollView>
  );
}

function ContactScreen() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Contact Us</Text>
      <View style={{ height: 8 }} />
      <Text style={styles.contactLine}>📞 Phone: {PHONE}</Text>
      <TouchableOpacity onPress={openFacebook}>
        <Text style={[styles.contactLine, styles.link]}>📘 Facebook: facebook.com/sweetbite</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={openMaps}>
        <Text style={[styles.contactLine, styles.link]}>📍 Address: {ADDRESS}</Text>
      </TouchableOpacity>

      <View style={{ height: 20 }} />
      <Text style={styles.sectionTitle}>Quick Actions</Text>
      <View style={styles.row}>
        <Button label="Call" onPress={callUs} />
        <Button label="Message (FB)" onPress={openFacebook} />
        <Button label="Open Maps" onPress={openMaps} />
      </View>
    </ScrollView>
  );
}

// ------------------------------
// Navigation + Provider
// ------------------------------
const Tab = createBottomTabNavigator();

function App() {
  const [cart, setCart] = useState<CartItem[]>([]);

  const addToCart = (p: Product) => {
    setCart((prev) => {
      const found = prev.find((i) => i.product.id === p.id);
      if (found) return prev.map((i) => (i.product.id === p.id ? { ...i, qty: i.qty + 1 } : i));
      return [...prev, { product: p, qty: 1 }];
    });
  };

  const removeFromCart = (id: number) => setCart((prev) => prev.filter((i) => i.product.id !== id));
  const clearCart = () => setCart([]);

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, clearCart }}>
      <NavigationContainer theme={{ ...DefaultTheme, colors: { ...DefaultTheme.colors, background: '#fff' } }}>
        <Tab.Navigator screenOptions={{ headerStyle: { backgroundColor: '#fde2ea' }, headerTitleStyle: { fontWeight: 'bold' }, tabBarActiveTintColor: '#d81b60', tabBarInactiveTintColor: '#555' }}>
          <Tab.Screen name="Home" component={HomeScreen} />
          <Tab.Screen name="Menu" component={MenuScreen} />
          <Tab.Screen name="Cart" component={CartScreen} />
          <Tab.Screen name="About" component={AboutScreen} />
          <Tab.Screen name="Contact" component={ContactScreen} />
        </Tab.Navigator>
      </NavigationContainer>
    </CartContext.Provider>
  );
}

registerRootComponent(App);
export default App;

// ------------------------------
// Styles
// ------------------------------
const styles = StyleSheet.create({
  container: { padding: 16, alignItems: 'center' },
  title: { fontSize: 28, fontWeight: 'bold', textAlign: 'center' },
  subtitle: { fontSize: 16, textAlign: 'center', marginTop: 8, color: '#444' },
  sectionTitle: { fontSize: 18, fontWeight: '600' },
  paragraph: { fontSize: 16, lineHeight: 22, marginTop: 8, textAlign: 'center' },
  contactLine: { fontSize: 16, marginVertical: 4 },
  link: { color: '#1a73e8', textDecorationLine: 'underline' },
  row: { flexDirection: 'row', gap: 10, marginTop: 12, flexWrap: 'wrap', justifyContent: 'center' },
  button: { backgroundColor: '#d81b60', paddingVertical: 10, paddingHorizontal: 14, borderRadius: 999 },
  buttonText: { color: '#fff', fontWeight: '700' },
  searchBar: { padding: 12 },
  input: { backgroundColor: '#f2f2f2', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 16 },
  chip: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999, backgroundColor: '#f2f2f2', marginRight: 8, marginVertical: 6 },
  chipActive: { backgroundColor: '#fde2ea' },
  chipText: { color: '#333' },
  chipTextActive: { color: '#d81b60', fontWeight: '700' },
  card: { backgroundColor: '#fff', borderRadius: 16, overflow: 'hidden', marginBottom: 14, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, shadowOffset: { width: 0, height: 3 }, elevation: 2 },
  cardImage: { width: '100%', height: 200 },
  cardTitle: { fontSize: 18, fontWeight: '700' },
  cardPrice: { marginTop: 6, marginBottom: 8, fontSize: 16 },
  featuredCard: { width: 220, backgroundColor: '#fff', borderRadius: 16, overflow: 'hidden', marginRight: 12, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, shadowOffset: { width: 0, height: 3 }, elevation: 2 },
  featuredImage: { width: 220, height: 140 },
  featuredName: { fontSize: 16, fontWeight: '700', paddingHorizontal: 10, paddingTop: 8 },
  featuredPrice: { fontSize: 14, paddingHorizontal: 10, paddingBottom: 10 },
  cartItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#eee', width: '100%' },
});
