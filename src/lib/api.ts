// HostelKart API Client with Interactive Mock Fallback
const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

// Interface Definitions
export interface User {
  id: string;
  email: string;
  role: "CUSTOMER" | "SELLER" | "ADMIN";
  firstName: string;
  middleName?: string;
  lastName: string;
  active: boolean;
  contact?: string;
  companyContact?: string;
  companyName?: string;
  gst?: string;
  image?: string | null;
}

export interface Address {
  id: string;
  city: string;
  state: string;
  country: string;
  addressLine: string;
  zipCode: string;
  label: "HOME" | "OFFICE" | "OTHER";
}

export interface Category {
  id: string;
  name: string;
  parentCategoryId?: string | null;
  subcategories?: Category[];
}

export interface MetadataField {
  fieldId: string;
  fieldName: string;
  possibleValues: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  categoryId: string;
  categoryName?: string;
  description: string;
  isCancellable: boolean;
  isReturnable: boolean;
  active: boolean;
  sellerId: string;
  sellerName?: string;
}

export interface ProductVariation {
  id: string;
  productId: string;
  quantityAvailable: number;
  price: number;
  metadata: Record<string, string>;
  isActive: boolean;
  primaryImage?: string;
  secondaryImages?: string[];
}

export interface CartItem {
  id: string;
  productId: string;
  productName: string;
  brand: string;
  productVariationId: string;
  price: number;
  quantity: number;
  metadata: Record<string, string>;
  primaryImage: string;
  isWishlistItem: boolean;
}

// Global state for Mock DB (client-side only)
class MockDatabase {
  private isClient = typeof window !== "undefined";

  constructor() {
    if (this.isClient && !localStorage.getItem("hostelkart_db_initialized_v10")) {
      this.seed();
    }
  }

  private get(key: string, defaultVal: any) {
    if (!this.isClient) return defaultVal;
    const val = localStorage.getItem(`hk_${key}`);
    return val ? JSON.parse(val) : defaultVal;
  }

  private set(key: string, data: any) {
    if (!this.isClient) return;
    localStorage.setItem(`hk_${key}`, JSON.stringify(data));
  }

  seed() {
    const categories: Category[] = [
      { id: "cat-bath", name: "Bath & Personal", parentCategoryId: null },
      { id: "cat-cleaning", name: "Cleaning", parentCategoryId: null },
      { id: "cat-bed", name: "Bed", parentCategoryId: null },
      { id: "cat-storage", name: "Storage", parentCategoryId: null },
      { id: "cat-kitchen", name: "Kitchen & Dining", parentCategoryId: null },
      { id: "cat-electronics", name: "Electronics", parentCategoryId: null },
      { id: "cat-decor", name: "Décor & Furniture", parentCategoryId: null },
      { id: "cat-class", name: "For Class", parentCategoryId: null },
      { id: "cat-extras", name: "Extras", parentCategoryId: null },
    ];

    const products: Product[] = [
      // Bath & Personal
      {
        id: "prod-axe-bodywash",
        name: "Axe Phoenix Body Wash for Men (Pack of 3)",
        brand: "Axe",
        categoryId: "cat-bath",
        categoryName: "Bath & Personal",
        description: "Axe Phoenix Body wash leaves you feeling clean, fresh, and smelling like refreshing mint and rosemary. Specially formulated for a quick, clarifying campus shower.",
        isCancellable: true,
        isReturnable: true,
        active: true,
        sellerId: "seller-1",
        sellerName: "Alpha Retailers Pvt Ltd",
      },
      {
        id: "prod-microfiber-towel",
        name: "Premium Microfiber Towel Set (2-Piece)",
        brand: "Solimo",
        categoryId: "cat-bath",
        categoryName: "Bath & Personal",
        description: "Super absorbent, ultra quick-drying microfiber towels that are light on the skin and highly compact. Perfect for tight hostel drying spaces.",
        isCancellable: true,
        isReturnable: true,
        active: true,
        sellerId: "seller-1",
        sellerName: "Alpha Retailers Pvt Ltd",
      },
      {
        id: "prod-dopp-kit",
        name: "Water-Resistant Canvas Dopp Kit Toiletries Bag",
        brand: "Solimo",
        categoryId: "cat-bath",
        categoryName: "Bath & Personal",
        description: "Spacious toiletries travel bag with water-resistant lining, multi-compartment dividers, and a sturdy handle. Organize all your personal grooming essentials.",
        isCancellable: true,
        isReturnable: true,
        active: true,
        sellerId: "seller-1",
        sellerName: "Alpha Retailers Pvt Ltd",
      },

      // Cleaning
      {
        id: "prod-tide-laundry-bag",
        name: "Heavy-Duty Mesh Laundry Bag with Drawstring",
        brand: "Tide",
        categoryId: "cat-cleaning",
        categoryName: "Cleaning",
        description: "Durable and breathable mesh laundry bag that holds up to 3 loads of college clothes. Keeps your dirty laundry ventilated and organized.",
        isCancellable: true,
        isReturnable: true,
        active: true,
        sellerId: "seller-1",
        sellerName: "Alpha Retailers Pvt Ltd",
      },
      {
        id: "prod-detergent-pods",
        name: "Tide 3-in-1 Laundry Detergent Pods (42 Count)",
        brand: "Tide",
        categoryId: "cat-cleaning",
        categoryName: "Cleaning",
        description: "Tide PODS is a 3-in-1 laundry solution: detergent, stain remover, and color protector. Super convenient for hostel washing machines.",
        isCancellable: true,
        isReturnable: true,
        active: true,
        sellerId: "seller-1",
        sellerName: "Alpha Retailers Pvt Ltd",
      },
      {
        id: "prod-cordless-vacuum",
        name: "Dyson V8 Origin Cordless Stick Vacuum Cleaner",
        brand: "Dyson",
        categoryId: "cat-cleaning",
        categoryName: "Cleaning",
        description: "Powerful, lightweight cordless vacuum engineered for deep cleaning hostel carpets, hard floors, and tight room corners. Converts easily to a handheld vacuum.",
        isCancellable: true,
        isReturnable: true,
        active: true,
        sellerId: "seller-1",
        sellerName: "Alpha Retailers Pvt Ltd",
      },

      // Bed
      {
        id: "prod-ortho-mattress",
        name: "Sleepwell Orthopedic Memory Foam Cot Mattress",
        brand: "Sleepwell",
        categoryId: "cat-bed",
        categoryName: "Bed",
        description: "Premium single orthopedic mattress designed to fit standard hostel cots. High-density responsive foam provides exceptional posture support.",
        isCancellable: true,
        isReturnable: false,
        active: true,
        sellerId: "seller-1",
        sellerName: "Alpha Retailers Pvt Ltd",
      },
      {
        id: "prod-satin-sheets",
        name: "Cotton Satin Single Bedsheet & Pillowcase Set",
        brand: "Bombay Dyeing",
        categoryId: "cat-bed",
        categoryName: "Bed",
        description: "Luxurious, breathable cotton satin bedsheet with matching pillowcase. High thread count ensures cooling comfort during intense study semesters.",
        isCancellable: true,
        isReturnable: true,
        active: true,
        sellerId: "seller-1",
        sellerName: "Alpha Retailers Pvt Ltd",
      },

      // Storage
      {
        id: "prod-command-hooks",
        name: "3M Command Damage-Free Utility Hooks (12-Pack)",
        brand: "3M",
        categoryId: "cat-storage",
        categoryName: "Storage",
        description: "Adhesive hooks that hold strongly and remove cleanly without damaging hostel walls. Perfect for keys, headphones, jackets, and towels.",
        isCancellable: true,
        isReturnable: true,
        active: true,
        sellerId: "seller-1",
        sellerName: "Alpha Retailers Pvt Ltd",
      },
      {
        id: "prod-closet-organizer",
        name: "Solimo 5-Shelf Hanging Wardrobe Closet Organizer",
        brand: "Solimo",
        categoryId: "cat-storage",
        categoryName: "Storage",
        description: "Fabric shelves that hang directly inside narrow wardrobes. Maximizes closet space to store shirts, trousers, socks, and study documents neatly.",
        isCancellable: true,
        isReturnable: true,
        active: true,
        sellerId: "seller-1",
        sellerName: "Alpha Retailers Pvt Ltd",
      },

      // Kitchen & Dining
      {
        id: "prod-coffee-maker",
        name: "Keurig K-Mini Single Serve Pod Coffee Maker",
        brand: "Keurig",
        categoryId: "cat-kitchen",
        categoryName: "Kitchen & Dining",
        description: "Ultra-compact single-serve coffeemaker that fits comfortably on any desk. Brews standard coffee pods in under 2 minutes for late-night classes.",
        isCancellable: true,
        isReturnable: true,
        active: true,
        sellerId: "seller-1",
        sellerName: "Alpha Retailers Pvt Ltd",
      },
      {
        id: "prod-milton-bottle",
        name: "Milton Thermosteel Insulated Steel Water Bottle",
        brand: "Milton",
        categoryId: "cat-kitchen",
        categoryName: "Kitchen & Dining",
        description: "Double-walled vacuum insulated hot & cold water bottle. Keeps water icy cold or piping hot for up to 24 hours. Durable and leak-proof.",
        isCancellable: true,
        isReturnable: true,
        active: true,
        sellerId: "seller-1",
        sellerName: "Alpha Retailers Pvt Ltd",
      },

      // Electronics
      {
        id: "prod-sony-headphones",
        name: "Sony WH-1000XM4 Active Noise Canceling Headphones",
        brand: "Sony",
        categoryId: "cat-electronics",
        categoryName: "Electronics",
        description: "Industry-leading active noise canceling headphones. Block out roommate noise and focus on lectures or study playlists. 30-hour battery life.",
        isCancellable: true,
        isReturnable: true,
        active: true,
        sellerId: "seller-1",
        sellerName: "Alpha Retailers Pvt Ltd",
      },
      {
        id: "prod-anker-powerbank",
        name: "Anker PowerCore 10000mAh Portable Phone Charger",
        brand: "Anker",
        categoryId: "cat-electronics",
        categoryName: "Electronics",
        description: "Ultra-compact, light high-speed phone power bank. Fits inside backpacks and pocket sleeves, ensuring your phone stays charged on campus.",
        isCancellable: true,
        isReturnable: true,
        active: true,
        sellerId: "seller-1",
        sellerName: "Alpha Retailers Pvt Ltd",
      },

      // Décor & Furniture
      {
        id: "prod-led-lamp",
        name: "Dimmable LED Desk Lamp with USB Charger Port",
        brand: "Lumens",
        categoryId: "cat-decor",
        categoryName: "Décor & Furniture",
        description: "Flexible dimmable desk lamp with 3 color temperatures, LCD calendar display, clock, and built-in USB ports to recharge your gadgets.",
        isCancellable: true,
        isReturnable: true,
        active: true,
        sellerId: "seller-1",
        sellerName: "Alpha Retailers Pvt Ltd",
      },
      {
        id: "prod-floor-ottoman",
        name: "Solimo Cozy Tufted Floor Cushion Ottoman Seat",
        brand: "Solimo",
        categoryId: "cat-decor",
        categoryName: "Décor & Furniture",
        description: "Plush, tufted round floor ottoman cushion. Provides extra comfortable seating on the floor for roommates during late night group projects.",
        isCancellable: true,
        isReturnable: true,
        active: true,
        sellerId: "seller-1",
        sellerName: "Alpha Retailers Pvt Ltd",
      },

      // For Class
      {
        id: "prod-wildcraft-backpack",
        name: "Wildcraft Alpinist 45L Water-Resistant Backpack",
        brand: "Wildcraft",
        categoryId: "cat-class",
        categoryName: "For Class",
        description: "Ergonomic, spacious college backpack with water-resistant polyester canvas. Multi-compartment layouts safely hold laptops up to 16 inches.",
        isCancellable: true,
        isReturnable: true,
        active: true,
        sellerId: "seller-1",
        sellerName: "Alpha Retailers Pvt Ltd",
      },
      {
        id: "prod-moleskine-notebooks",
        name: "Moleskine Classic Hardcover Notebooks (3-Pack)",
        brand: "Moleskine",
        categoryId: "cat-class",
        categoryName: "For Class",
        description: "Premium acid-free ruled notebooks with thick ivory sheets, elastic closures, and expandable back pockets. The gold standard for class drafting.",
        isCancellable: true,
        isReturnable: true,
        active: true,
        sellerId: "seller-1",
        sellerName: "Alpha Retailers Pvt Ltd",
      },

      // Extras
      {
        id: "prod-belkin-extension",
        name: "Belkin 4-Outlet Surge Protector Extension Cord",
        brand: "Belkin",
        categoryId: "cat-extras",
        categoryName: "Extras",
        description: "Ideal for expanding wall outlets in older hostel dorms. Heavy-duty 2-meter cable with individual safety shutters and indicator switches.",
        isCancellable: true,
        isReturnable: true,
        active: true,
        sellerId: "seller-1",
        sellerName: "Alpha Retailers Pvt Ltd",
      },
      {
        id: "prod-ulock-bike",
        name: "Decathlon Heavy-Duty Steel Bike U-Lock",
        brand: "Decathlon",
        categoryId: "cat-extras",
        categoryName: "Extras",
        description: "High-security anti-pick hardened steel U-lock to lock bicycles, scooters, or cabinets safely on campus grounds.",
        isCancellable: true,
        isReturnable: true,
        active: true,
        sellerId: "seller-1",
        sellerName: "Alpha Retailers Pvt Ltd",
      },
    ];

    const variations: ProductVariation[] = [
      // Bath & Personal
      {
        id: "var-axe-bodywash",
        productId: "prod-axe-bodywash",
        quantityAvailable: 50,
        price: 499.00,
        metadata: { Scent: "Phoenix Mint", Volume: "16oz" },
        isActive: true,
        primaryImage: "https://m.media-amazon.com/images/I/81h94z285GL._SL1500_.jpg",
        secondaryImages: [],
      },
      {
        id: "var-microfiber-towel",
        productId: "prod-microfiber-towel",
        quantityAvailable: 35,
        price: 399.00,
        metadata: { Color: "Aqua Blue", Material: "Microfiber" },
        isActive: true,
        primaryImage: "https://m.media-amazon.com/images/I/81N0F-2yTUL._AC_SL1500_.jpg",
        secondaryImages: [],
      },
      {
        id: "var-dopp-kit",
        productId: "prod-dopp-kit",
        quantityAvailable: 40,
        price: 549.00,
        metadata: { Color: "Charcoal Grey", Material: "Waxed Canvas" },
        isActive: true,
        primaryImage: "https://m.media-amazon.com/images/I/81hB8cK6JWL._AC_SL1500_.jpg",
        secondaryImages: [],
      },

      // Cleaning
      {
        id: "var-tide-laundry-bag",
        productId: "prod-tide-laundry-bag",
        quantityAvailable: 60,
        price: 249.00,
        metadata: { Color: "Pure White", Size: "Jumbo" },
        isActive: true,
        primaryImage: "https://m.media-amazon.com/images/I/81Pz-0u6aWL._AC_SL1500_.jpg",
        secondaryImages: [],
      },
      {
        id: "var-detergent-pods",
        productId: "prod-detergent-pods",
        quantityAvailable: 80,
        price: 899.00,
        metadata: { Pack: "42 Pods", Scent: "Clean Meadow" },
        isActive: true,
        primaryImage: "https://m.media-amazon.com/images/I/81Xh2Y3n-TL._SL1500_.jpg",
        secondaryImages: [],
      },
      {
        id: "var-cordless-vacuum",
        productId: "prod-cordless-vacuum",
        quantityAvailable: 10,
        price: 28999.00,
        metadata: { Color: "Nickel Iron", Speed: "Dual Mode" },
        isActive: true,
        primaryImage: "https://m.media-amazon.com/images/I/61b7L47zFAL._AC_SL1500_.jpg",
        secondaryImages: [],
      },

      // Bed
      {
        id: "var-ortho-mattress",
        productId: "prod-ortho-mattress",
        quantityAvailable: 25,
        price: 3899.00,
        metadata: { Size: "Single 6x3", Firmness: "Orthopedic Medium" },
        isActive: true,
        primaryImage: "https://m.media-amazon.com/images/I/71nZ2fB9vLL._AC_SL1500_.jpg",
        secondaryImages: [],
      },
      {
        id: "var-satin-sheets",
        productId: "prod-satin-sheets",
        quantityAvailable: 45,
        price: 799.00,
        metadata: { Color: "Slate Blue", Size: "Single" },
        isActive: true,
        primaryImage: "https://m.media-amazon.com/images/I/71k42xW-LIL._AC_SL1500_.jpg",
        secondaryImages: [],
      },

      // Storage
      {
        id: "var-command-hooks",
        productId: "prod-command-hooks",
        quantityAvailable: 120,
        price: 199.00,
        metadata: { Size: "Medium Hooks", WeightLimit: "3 lbs" },
        isActive: true,
        primaryImage: "https://m.media-amazon.com/images/I/71F9yOsqfYL._AC_SL1500_.jpg",
        secondaryImages: [],
      },
      {
        id: "var-closet-organizer",
        productId: "prod-closet-organizer",
        quantityAvailable: 35,
        price: 499.00,
        metadata: { Color: "Taupe Brown", Shelves: "5-Shelf" },
        isActive: true,
        primaryImage: "https://m.media-amazon.com/images/I/81v53Hn8aTL._AC_SL1500_.jpg",
        secondaryImages: [],
      },

      // Kitchen & Dining
      {
        id: "var-coffee-maker",
        productId: "prod-coffee-maker",
        quantityAvailable: 15,
        price: 5999.00,
        metadata: { Color: "Matte Black", Capacity: "Single Cup" },
        isActive: true,
        primaryImage: "https://m.media-amazon.com/images/I/71-2QnU69EL._AC_SL1500_.jpg",
        secondaryImages: [],
      },
      {
        id: "var-milton-bottle",
        productId: "prod-milton-bottle",
        quantityAvailable: 90,
        price: 799.00,
        metadata: { Color: "Brushed Steel", Capacity: "1.0L" },
        isActive: true,
        primaryImage: "https://m.media-amazon.com/images/I/61B+M9xX2pL._SL1500_.jpg",
        secondaryImages: [
          "https://m.media-amazon.com/images/I/61t04yO+KxL._SL1500_.jpg",
          "https://m.media-amazon.com/images/I/61r5K8QjSFL._SL1500_.jpg"
        ],
      },

      // Electronics
      {
        id: "var-sony-headphones-blue",
        productId: "prod-sony-headphones",
        quantityAvailable: 15,
        price: 19999.00,
        metadata: { Color: "Midnight Blue" },
        isActive: true,
        primaryImage: "https://m.media-amazon.com/images/I/71o8Q5hCeVL._AC_SL1500_.jpg",
        secondaryImages: [
          "https://m.media-amazon.com/images/I/61+9Y3D39mL._AC_SL1500_.jpg",
          "https://m.media-amazon.com/images/I/81KMrLskSJL._AC_SL1500_.jpg"
        ],
      },
      {
        id: "var-sony-headphones-black",
        productId: "prod-sony-headphones",
        quantityAvailable: 20,
        price: 19999.00,
        metadata: { Color: "Matte Black" },
        isActive: true,
        primaryImage: "https://m.media-amazon.com/images/I/61+9Y3D39mL._AC_SL1500_.jpg",
        secondaryImages: [
          "https://m.media-amazon.com/images/I/71o8Q5hCeVL._AC_SL1500_.jpg",
          "https://m.media-amazon.com/images/I/81KMrLskSJL._AC_SL1500_.jpg"
        ],
      },
      {
        id: "var-anker-powerbank",
        productId: "prod-anker-powerbank",
        quantityAvailable: 75,
        price: 1899.00,
        metadata: { Color: "Stealth Black", Power: "10000mAh" },
        isActive: true,
        primaryImage: "https://m.media-amazon.com/images/I/618xQW+P9XL._AC_SL1500_.jpg",
        secondaryImages: [],
      },

      // Décor & Furniture
      {
        id: "var-led-lamp-black",
        productId: "prod-led-lamp",
        quantityAvailable: 45,
        price: 999.00,
        metadata: { Color: "Matte Black", Brightness: "900lm" },
        isActive: true,
        primaryImage: "https://m.media-amazon.com/images/I/61jCtzH-EUL._AC_SL1500_.jpg",
        secondaryImages: [
          "https://m.media-amazon.com/images/I/61G+h-vXf3L._AC_SL1500_.jpg",
          "https://m.media-amazon.com/images/I/71fD4bYV2TL._AC_SL1500_.jpg"
        ],
      },
      {
        id: "var-floor-ottoman",
        productId: "prod-floor-ottoman",
        quantityAvailable: 30,
        price: 1199.00,
        metadata: { Color: "Mustard Gold", Size: "22-inch" },
        isActive: true,
        primaryImage: "https://m.media-amazon.com/images/I/71B9g+kH1zL._AC_SL1500_.jpg",
        secondaryImages: [],
      },

      // For Class
      {
        id: "var-wildcraft-backpack-black",
        productId: "prod-wildcraft-backpack",
        quantityAvailable: 40,
        price: 2499.00,
        metadata: { Color: "Carbon Black", Capacity: "45L" },
        isActive: true,
        primaryImage: "https://m.media-amazon.com/images/I/91M83w2P0oL._SL1500_.jpg",
        secondaryImages: [
          "https://m.media-amazon.com/images/I/91S1H5j0VTL._SL1500_.jpg",
          "https://m.media-amazon.com/images/I/91y3u0b8qIL._SL1500_.jpg"
        ],
      },
      {
        id: "var-moleskine-notebooks",
        productId: "prod-moleskine-notebooks",
        quantityAvailable: 50,
        price: 1499.00,
        metadata: { Color: "Classic Black", Layout: "Ruled" },
        isActive: true,
        primaryImage: "https://m.media-amazon.com/images/I/71G18LzM6NL._AC_SL1500_.jpg",
        secondaryImages: [],
      },

      // Extras
      {
        id: "var-belkin-extension",
        productId: "prod-belkin-extension",
        quantityAvailable: 90,
        price: 1299.00,
        metadata: { Color: "Slate Grey", Outlets: "4-Sockets" },
        isActive: true,
        primaryImage: "https://m.media-amazon.com/images/I/51wB7-7QSSL._AC_SL1500_.jpg",
        secondaryImages: [],
      },
      {
        id: "var-ulock-bike",
        productId: "prod-ulock-bike",
        quantityAvailable: 25,
        price: 899.00,
        metadata: { Color: "Safety Yellow", Type: "Hardened Steel" },
        isActive: true,
        primaryImage: "https://m.media-amazon.com/images/I/71G-L5+R9eL._AC_SL1500_.jpg",
        secondaryImages: [],
      },
    ];

    const users: User[] = [
      {
        id: "admin-1",
        email: "admin@hostelkart.com",
        role: "ADMIN",
        firstName: "System",
        lastName: "Admin",
        active: true,
      },
      {
        id: "seller-1",
        email: "seller@hostelkart.com",
        role: "SELLER",
        firstName: "Alpha",
        lastName: "Sellers",
        companyName: "Alpha Retailers Pvt Ltd",
        companyContact: "9876543211",
        gst: "07AAAAA1111A1Z1",
        active: true,
      },
      {
        id: "cust-1",
        email: "student@hostelkart.com",
        role: "CUSTOMER",
        firstName: "Aryan",
        lastName: "Sharma",
        contact: "9876543210",
        active: true,
      },
    ];

    const addresses: Record<string, Address[]> = {
      "cust-1": [
        {
          id: "addr-1",
          city: "New Delhi",
          state: "Delhi",
          country: "India",
          addressLine: "Room 304, Hostel B, IIT Delhi Campus",
          zipCode: "110016",
          label: "HOME",
        },
      ],
    };

    const metadataFields: MetadataField[] = [
      { fieldId: "meta-1", fieldName: "Color", possibleValues: "Matte Black,Snow White,Midnight Blue,Silver Steel,Crimson Red,Slate Grey,Stealth Black,Olive Green,Carbon Black,Space Gray,Brushed Steel,Heather Gray,Pastel Teal,Teal Blue,Natural Wood,Neon Blue" },
      { fieldId: "meta-2", fieldName: "Storage", possibleValues: "128GB,256GB,512GB,1TB" },
      { fieldId: "meta-3", fieldName: "Size", possibleValues: "Single 6x3,Double 6x6,2m Cord,Single 90x60,12-Pack" },
      { fieldId: "meta-4", fieldName: "Brightness", possibleValues: "500lm,800lm,1200lm,900lm" },
      { fieldId: "meta-5", fieldName: "Capacity", possibleValues: "1.0L,1.5L,20L,45L" },
    ];

    this.set("categories", categories);
    this.set("products", products);
    this.set("variations", variations);
    this.set("users", users);
    this.set("addresses", addresses);
    this.set("metadataFields", metadataFields);
    if (this.isClient) {
      localStorage.setItem("hostelkart_db_initialized_v10", "true");
    }
  }

  get categories(): Category[] { return this.get("categories", []); }
  set categories(val: Category[]) { this.set("categories", val); }

  get products(): Product[] { return this.get("products", []); }
  set products(val: Product[]) { this.set("products", val); }

  get variations(): ProductVariation[] { return this.get("variations", []); }
  set variations(val: ProductVariation[]) { this.set("variations", val); }

  get users(): User[] { return this.get("users", []); }
  set users(val: User[]) { this.set("users", val); }

  get addresses(): Record<string, Address[]> { return this.get("addresses", {}); }
  set addresses(val: Record<string, Address[]>) { this.set("addresses", val); }

  get metadataFields(): MetadataField[] { return this.get("metadataFields", []); }
  set metadataFields(val: MetadataField[]) { this.set("metadataFields", val); }

  get cart(): CartItem[] { return this.get("cart", []); }
  set cart(val: CartItem[]) { this.set("cart", val); }
}

export const mockDb = new MockDatabase();

// Token and Session management helper
const sessionHelper = {
  isClient: typeof window !== "undefined",
  getToken(): string | null {
    if (!this.isClient) return null;
    const token = localStorage.getItem("hk_access_token");
    if (!token || token === "null" || token === "undefined" || token === "") return null;
    return token;
  },
  setToken(token: string) {
    if (!this.isClient) return;
    localStorage.setItem("hk_access_token", token);
  },
  clearToken() {
    if (!this.isClient) return;
    localStorage.removeItem("hk_access_token");
    localStorage.removeItem("hk_user");
  },
  getUser(): User | null {
    if (!this.isClient) return null;
    const u = localStorage.getItem("hk_user");
    if (!u || u === "null" || u === "undefined" || u === "") return null;
    try {
      return JSON.parse(u);
    } catch {
      return null;
    }
  },
  setUser(user: User) {
    if (!this.isClient) return;
    localStorage.setItem("hk_user", JSON.stringify(user));
  },
  isDemoMode(): boolean {
    if (!this.isClient) return true;
    const demoSetting = localStorage.getItem("hk_demo_mode");
    if (demoSetting === "false") return false;
    if (demoSetting === "true") return true;
    // Default to true (demo mode) if no setting and backend status is unknown or offline
    return !localStorage.getItem("hk_backend_online");
  },
  setDemoMode(val: boolean) {
    if (!this.isClient) return;
    localStorage.setItem("hk_demo_mode", String(val));
  },
};

const isSeededProduct = (productId: string) => {
  const id = productId.toLowerCase();
  return id.includes("000000000001") || id.includes("000000000101") ||
         id.includes("000000000002") || id.includes("000000000102") ||
         id.includes("000000000003") || id.includes("000000000103") ||
         id.includes("000000000004") || id.includes("000000000104") ||
         id.includes("000000000005") || id.includes("000000000105") ||
         id.includes("000000000006") || id.includes("000000000106") ||
         id.includes("000000000007") || id.includes("000000000107") ||
         id.includes("000000000008") || id.includes("000000000108") ||
         id.includes("000000000009") || id.includes("000000000109") ||
         id.includes("000000000010") || id.includes("000000000110") ||
         id.includes("000000000011") || id.includes("000000000111");
};

function sanitizeApiResponseImages(data: any, parentProductId?: string): any {
  if (!data || typeof data !== "object") {
    return data;
  }

  if (Array.isArray(data)) {
    return data.map(item => sanitizeApiResponseImages(item, parentProductId));
  }

  const result = { ...data };

  // Detect product context and names for seeded products mapping
  const name = result.name || result.productName;
  if (name && typeof name === "string") {
    const nameLower = name.toLowerCase();
    let mappedImg = "";
    if (nameLower.includes("mattress")) mappedImg = "/images/products/sleepwell_mattress.png";
    else if (nameLower.includes("sheets")) mappedImg = "/images/products/satin_sheets.png";
    else if (nameLower.includes("dopp kit") || nameLower.includes("dopp-kit")) mappedImg = "/images/products/dopp_kit.png";
    else if (nameLower.includes("towel")) mappedImg = "/images/products/microfiber_towel.png";
    else if (nameLower.includes("laundry bag") || nameLower.includes("laundry-bag")) mappedImg = "/images/products/laundry_bag.png";
    else if (nameLower.includes("desk lamp") || nameLower.includes("led lamp")) mappedImg = "/images/products/dimmable_led_lamp.png";
    else if (nameLower.includes("headphones")) mappedImg = "/images/products/sony_headphones.png";
    else if (nameLower.includes("surge protector") || nameLower.includes("extension")) mappedImg = "/images/products/belkin_surge_protector.png";
    else if (nameLower.includes("notebooks")) mappedImg = "/images/products/moleskine_notebooks.png";
    else if (nameLower.includes("backpack")) mappedImg = "/images/products/wildcraft_backpack.png";
    else if (nameLower.includes("bottle")) mappedImg = "/images/products/milton_water_bottle.png";
    else if (nameLower.includes("axe") || nameLower.includes("body wash") || nameLower.includes("bodywash")) mappedImg = "/images/products/axe_bodywash.png";
    else if (nameLower.includes("pods") || nameLower.includes("detergent")) mappedImg = "/images/products/detergent_pods.png";
    else if (nameLower.includes("vacuum") || nameLower.includes("dyson")) mappedImg = "/images/products/cordless_vacuum.png";
    else if (nameLower.includes("hooks") || nameLower.includes("3m") || nameLower.includes("command")) mappedImg = "/images/products/command_hooks.png";
    else if (nameLower.includes("closet") || nameLower.includes("organizer") || nameLower.includes("wardrobe")) mappedImg = "/images/products/closet_organizer.png";
    else if (nameLower.includes("coffee") || nameLower.includes("keurig")) mappedImg = "/images/products/coffee_maker.png";
    else if (nameLower.includes("anker") || nameLower.includes("powerbank") || nameLower.includes("charger") || nameLower.includes("powercore")) mappedImg = "/images/products/anker_powerbank.png";
    else if (nameLower.includes("ottoman") || nameLower.includes("cushion")) mappedImg = "/images/products/floor_ottoman.png";
    else if (nameLower.includes("lock") || nameLower.includes("bike") || nameLower.includes("u-lock")) mappedImg = "/images/products/ulock_bike.png";

    if (mappedImg) {
      result.image = mappedImg;
      result.primaryImage = mappedImg;
      if (result.variations && Array.isArray(result.variations)) {
        result.variations.forEach((v: any) => {
          v.primaryImage = mappedImg;
        });
      }
    }
  }

  // Detect product context
  let currentProductId = result.productId || (typeof result.id === "string" && (result.id.startsWith("prod-") || result.name !== undefined) ? result.id : parentProductId);
  
  const isDemo = sessionHelper.isDemoMode();
  if (currentProductId && typeof currentProductId === "string") {
    const isSeeded = isSeededProduct(currentProductId);
    if (isDemo || isSeeded) {
      if (result.image !== undefined && (!result.image || !result.image.startsWith("/images/"))) {
        result.image = getLocalProductImage(currentProductId);
      }
      if (result.primaryImage !== undefined && (!result.primaryImage || !result.primaryImage.startsWith("/images/"))) {
        result.primaryImage = getLocalProductImage(currentProductId);
      }
      if (result.secondaryImages && Array.isArray(result.secondaryImages)) {
        result.secondaryImages = result.secondaryImages.map((img: any) => 
          (typeof img === "string" && img.startsWith("/images/")) ? img : getLocalProductImage(currentProductId)
        );
      }
    } else {
      const sanitizeImageUrl = (url: any) => {
        if (typeof url === "string") {
          if (url.startsWith("/images/")) {
            return url;
          }
          if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("http:/") || url.startsWith("https:/")) {
            return url;
          }
          if (url.startsWith("uploads/")) {
            return `${BASE_URL}/${url}`;
          }
          if (url.startsWith("/uploads/")) {
            return `${BASE_URL}${url}`;
          }
          // If it's a raw filename from previous database seed
          if (url.endsWith(".jpg") || url.endsWith(".png") || url.endsWith(".jpeg") || url.endsWith(".bmp")) {
            // Check if name has mapped it already; otherwise return safe fallback
            return `/images/products/sleepwell_mattress.png`;
          }
        }
        return url;
      };
      if (result.image !== undefined) {
        result.image = sanitizeImageUrl(result.image);
      }
      if (result.primaryImage !== undefined) {
        result.primaryImage = sanitizeImageUrl(result.primaryImage);
      }
      if (result.secondaryImages && Array.isArray(result.secondaryImages)) {
        result.secondaryImages = result.secondaryImages.map((img: any) => sanitizeImageUrl(img));
      }
    }
  }

  // Recursively sanitize all keys
  for (const key in result) {
    if (result.hasOwnProperty(key)) {
      result[key] = sanitizeApiResponseImages(result[key], currentProductId);
    }
  }

  return result;
}

// API Fetch engine
export function isTokenExpired(token: string | null): boolean {
  if (!token || token === "null" || token === "undefined" || token === "") return true;
  const parts = token.split(".");
  if (parts.length !== 3) return false; // Bypass mock tokens
  try {
    const payload = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")));
    if (payload.exp) {
      return payload.exp * 1000 < Date.now();
    }
  } catch (e) {
    return false;
  }
  return false;
}

function adaptResponse(path: string, json: any): any {
  if (!json) return json;

  const cleanPath = path.split("?")[0];

  // 1. Adapt /customer/categories response
  if (cleanPath === "/customer/categories") {
    if (json.data && Array.isArray(json.data)) {
      return json.data;
    }
  }

  // 2. Adapt /customer/products, /admin/products, and /seller/products response
  if (cleanPath === "/customer/products" || cleanPath === "/admin/products" || cleanPath === "/seller/products") {
    if (json.data && json.data.products && !json.data.content) {
      json.data.content = json.data.products;
    }
    // Make sure variation objects have "id" mapped from "variationId" for UI compatibility
    if (json.data && json.data.content && Array.isArray(json.data.content)) {
      json.data.content.forEach((prod: any) => {
        if (prod.variations && Array.isArray(prod.variations)) {
          prod.variations.forEach((v: any) => {
            if (v.variationId && !v.id) {
              v.id = v.variationId;
            }
          });
          // Compute image and minPrice fallbacks from variations
          if (!prod.image && prod.variations.length > 0) {
            prod.image = prod.variations[0].primaryImage;
          }
          if (prod.minPrice === undefined && prod.variations.length > 0) {
            const prices = prod.variations.map((v: any) => v.price).filter(Boolean);
            prod.minPrice = prices.length > 0 ? Math.min(...prices) : 0;
          }
        }
      });
    }
  }

  // 3. Adapt /admin/sellers and /admin/customers response
  if (cleanPath === "/admin/sellers" || cleanPath === "/admin/customers") {
    if (Array.isArray(json.data)) {
      const originalData = json.data;
      json.data = {
        content: originalData,
        totalElements: json.totalElements || originalData.length,
        totalPages: json.totalPages || 1,
        currentPage: json.currentPage || 0,
        pageSize: json.pageSize || originalData.length
      };
    }
  }

  // 4. Adapt /customer/products/{id} response
  if (cleanPath.startsWith("/customer/products/") && !cleanPath.endsWith("/similar")) {
    if (json.data && !Array.isArray(json.data)) {
      // Map inner variations variationId -> id for compatibility
      if (json.data.variations && Array.isArray(json.data.variations)) {
        json.data.variations.forEach((v: any) => {
          if (v.variationId && !v.id) {
            v.id = v.variationId;
          }
        });
      }
      return json.data;
    }
  }

  // 5. Adapt /customer/products/{id}/similar response
  if (cleanPath.startsWith("/customer/products/") && cleanPath.endsWith("/similar")) {
    if (json.data && json.data.similarProducts) {
      // Map inner variations variationId -> id for compatibility
      if (Array.isArray(json.data.similarProducts)) {
        json.data.similarProducts.forEach((prod: any) => {
          if (prod.variations && Array.isArray(prod.variations)) {
            prod.variations.forEach((v: any) => {
              if (v.variationId && !v.id) {
                v.id = v.variationId;
              }
            });
            // Compute image and minPrice fallbacks from variations
            if (!prod.image && prod.variations.length > 0) {
              prod.image = prod.variations[0].primaryImage;
            }
            if (prod.minPrice === undefined && prod.variations.length > 0) {
              const prices = prod.variations.map((v: any) => v.price).filter(Boolean);
              prod.minPrice = prices.length > 0 ? Math.min(...prices) : 0;
            }
          }
        });
      }
      return json.data.similarProducts;
    }
  }

  // 6. Adapt /customer/categories/filter-details response
  if (cleanPath === "/customer/categories/filter-details") {
    if (json.data) {
      return json.data;
    }
  }

  return json;
}

let cachedLiveVariationMap: Record<string, string> | null = null;

async function getLiveVariationId(mockVarId: string): Promise<string> {
  console.log("[MAPPING DEBUG] getLiveVariationId invoked with:", mockVarId);
  if (cachedLiveVariationMap && cachedLiveVariationMap[mockVarId]) {
    console.log("[MAPPING DEBUG] Found cached variation mapping:", mockVarId, "->", cachedLiveVariationMap[mockVarId]);
    return cachedLiveVariationMap[mockVarId];
  }

  try {
    const res = await fetch(`${BASE_URL}/customer/products?max=100`, {
      credentials: "include",
      cache: "no-store"
    });
    if (!res.ok) {
      console.warn("[MAPPING DEBUG] Fetch products not ok:", res.status);
      return mockVarId;
    }
    const json = await res.json();
    console.log("[MAPPING DEBUG] Raw json response keys:", Object.keys(json), "data:", Object.keys(json.data || {}));
    const list = json?.data?.products || json?.data?.content || [];
    console.log("[MAPPING DEBUG] Parsed products list length:", list.length);
    
    const newMap: Record<string, string> = {};
    list.forEach((p: any) => {
      if (!p.variations || p.variations.length === 0) return;
      const primaryVarId = p.variations[0].id || p.variations[0].variationId;
      if (!primaryVarId) return;

      const nameLower = p.name.toLowerCase();
      if (nameLower.includes("mattress")) {
        newMap["var-ortho-mattress"] = primaryVarId;
      } else if (nameLower.includes("sheets")) {
        newMap["var-satin-sheets"] = primaryVarId;
      } else if (nameLower.includes("dopp kit") || nameLower.includes("dopp-kit")) {
        newMap["var-dopp-kit"] = primaryVarId;
      } else if (nameLower.includes("towel")) {
        newMap["var-microfiber-towel"] = primaryVarId;
      } else if (nameLower.includes("laundry bag") || nameLower.includes("laundry-bag")) {
        newMap["var-tide-laundry-bag"] = primaryVarId;
      } else if (nameLower.includes("desk lamp") || nameLower.includes("led lamp") || nameLower.includes("lamp")) {
        newMap["var-led-lamp-black"] = primaryVarId;
        newMap["var-led-lamp"] = primaryVarId;
      } else if (nameLower.includes("headphones") || nameLower.includes("sony")) {
        newMap["var-sony-headphones-black"] = primaryVarId;
        newMap["var-sony-headphones"] = primaryVarId;
      } else if (nameLower.includes("surge protector") || nameLower.includes("extension") || nameLower.includes("belkin")) {
        newMap["var-belkin-extension"] = primaryVarId;
      } else if (nameLower.includes("notebooks") || nameLower.includes("moleskine")) {
        newMap["var-moleskine-notebooks"] = primaryVarId;
      } else if (nameLower.includes("backpack") || nameLower.includes("wildcraft")) {
        newMap["var-wildcraft-backpack-black"] = primaryVarId;
        newMap["var-wildcraft-backpack"] = primaryVarId;
      } else if (nameLower.includes("bottle") || nameLower.includes("milton")) {
        newMap["var-milton-bottle"] = primaryVarId;
      } else if (nameLower.includes("axe") || nameLower.includes("body wash") || nameLower.includes("bodywash")) {
        newMap["var-axe-bodywash"] = primaryVarId;
      } else if (nameLower.includes("pods") || nameLower.includes("detergent")) {
        newMap["var-detergent-pods"] = primaryVarId;
      } else if (nameLower.includes("dyson") || nameLower.includes("vacuum")) {
        newMap["var-cordless-vacuum"] = primaryVarId;
      } else if (nameLower.includes("hooks") || nameLower.includes("3m")) {
        newMap["var-command-hooks"] = primaryVarId;
      } else if (nameLower.includes("closet") || nameLower.includes("wardrobe") || nameLower.includes("organizer")) {
        newMap["var-closet-organizer"] = primaryVarId;
      } else if (nameLower.includes("coffee") || nameLower.includes("keurig")) {
        newMap["var-coffee-maker"] = primaryVarId;
      } else if (nameLower.includes("anker") || nameLower.includes("powerbank") || nameLower.includes("charger")) {
        newMap["var-anker-powerbank"] = primaryVarId;
      } else if (nameLower.includes("ottoman") || nameLower.includes("cushion")) {
        newMap["var-floor-ottoman"] = primaryVarId;
      } else if (nameLower.includes("lock") || nameLower.includes("bike") || nameLower.includes("u-lock")) {
        newMap["var-ulock-bike"] = primaryVarId;
      }
    });

    cachedLiveVariationMap = newMap;
    console.log("[MAPPING DEBUG] Built cachedLiveVariationMap:", cachedLiveVariationMap);
    const mappedVal = cachedLiveVariationMap[mockVarId] || mockVarId;
    console.log("[MAPPING DEBUG] Returning mapped value:", mappedVal);
    return mappedVal;
  } catch (e) {
    console.error("Failed to build live variation map:", e);
    return mockVarId;
  }
}

let cachedLiveProductMap: Record<string, string> | null = null;

async function getLiveProductId(mockProdId: string): Promise<string> {
  console.log("[MAPPING DEBUG] getLiveProductId invoked with:", mockProdId);
  if (cachedLiveProductMap && cachedLiveProductMap[mockProdId]) {
    console.log("[MAPPING DEBUG] Found cached product mapping:", mockProdId, "->", cachedLiveProductMap[mockProdId]);
    return cachedLiveProductMap[mockProdId];
  }

  try {
    const res = await fetch(`${BASE_URL}/customer/products?max=100`, {
      credentials: "include",
      cache: "no-store"
    });
    if (!res.ok) {
      console.warn("[MAPPING DEBUG] Fetch products not ok:", res.status);
      return mockProdId;
    }
    const json = await res.json();
    const list = json?.data?.products || json?.data?.content || [];
    
    const newMap: Record<string, string> = {};
    list.forEach((p: any) => {
      const primaryProdId = p.id;
      if (!primaryProdId) return;

      const nameLower = p.name.toLowerCase();
      if (nameLower.includes("mattress")) newMap["prod-ortho-mattress"] = primaryProdId;
      else if (nameLower.includes("sheets")) newMap["prod-satin-sheets"] = primaryProdId;
      else if (nameLower.includes("dopp kit") || nameLower.includes("dopp-kit")) newMap["prod-dopp-kit"] = primaryProdId;
      else if (nameLower.includes("towel")) newMap["prod-microfiber-towel"] = primaryProdId;
      else if (nameLower.includes("laundry bag") || nameLower.includes("laundry-bag")) newMap["prod-tide-laundry-bag"] = primaryProdId;
      else if (nameLower.includes("desk lamp") || nameLower.includes("led lamp") || nameLower.includes("lamp")) newMap["prod-led-lamp"] = primaryProdId;
      else if (nameLower.includes("headphones") || nameLower.includes("sony")) newMap["prod-sony-headphones"] = primaryProdId;
      else if (nameLower.includes("surge protector") || nameLower.includes("extension") || nameLower.includes("belkin")) newMap["prod-belkin-extension"] = primaryProdId;
      else if (nameLower.includes("notebooks") || nameLower.includes("moleskine")) newMap["prod-moleskine-notebooks"] = primaryProdId;
      else if (nameLower.includes("backpack") || nameLower.includes("wildcraft")) newMap["prod-wildcraft-backpack"] = primaryProdId;
      else if (nameLower.includes("bottle") || nameLower.includes("milton")) newMap["prod-milton-bottle"] = primaryProdId;
      else if (nameLower.includes("axe") || nameLower.includes("body wash") || nameLower.includes("bodywash")) newMap["prod-axe-bodywash"] = primaryProdId;
      else if (nameLower.includes("pods") || nameLower.includes("detergent")) newMap["prod-detergent-pods"] = primaryProdId;
      else if (nameLower.includes("dyson") || nameLower.includes("vacuum")) newMap["prod-cordless-vacuum"] = primaryProdId;
      else if (nameLower.includes("hooks") || nameLower.includes("3m")) newMap["prod-command-hooks"] = primaryProdId;
      else if (nameLower.includes("closet") || nameLower.includes("wardrobe") || nameLower.includes("organizer")) newMap["prod-closet-organizer"] = primaryProdId;
      else if (nameLower.includes("coffee") || nameLower.includes("keurig")) newMap["prod-coffee-maker"] = primaryProdId;
      else if (nameLower.includes("anker") || nameLower.includes("powerbank") || nameLower.includes("charger")) newMap["prod-anker-powerbank"] = primaryProdId;
      else if (nameLower.includes("ottoman") || nameLower.includes("cushion")) newMap["prod-floor-ottoman"] = primaryProdId;
      else if (nameLower.includes("lock") || nameLower.includes("bike") || nameLower.includes("u-lock")) newMap["prod-ulock-bike"] = primaryProdId;
    });

    cachedLiveProductMap = newMap;
    console.log("[MAPPING DEBUG] Built cachedLiveProductMap:", cachedLiveProductMap);
    const mappedVal = cachedLiveProductMap[mockProdId] || mockProdId;
    console.log("[MAPPING DEBUG] Returning mapped product value:", mappedVal);
    return mappedVal;
  } catch (e) {
    console.error("Failed to build live product map:", e);
    return mockProdId;
  }
}

async function request(path: string, options: RequestInit = {}): Promise<any> {
  // Direct bypass for /admin/profile since backend has no profile endpoint for ADMIN
  if (path.split("?")[0] === "/admin/profile") {
    return {
      id: "admin-1",
      email: "admin@ecommerce.com",
      role: "ADMIN",
      firstName: "System",
      lastName: "Admin",
      active: true
    };
  }

  const token = sessionHelper.getToken();
  const headers = new Headers(options.headers || {});
  
  if (token && token !== "null" && token !== "undefined" && token !== "") {
    if (isTokenExpired(token)) {
      console.warn("Access token expired, removing session.");
      sessionHelper.clearToken();
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("auth_session_expired"));
      }
    } else {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  // Set Content-Type default if not multipart
  if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const finalOptions: RequestInit = {
    credentials: "include",
    ...(options.method === "GET" ? { cache: "no-store" } : {}),
    ...options,
    headers,
  };

  const isDemo = sessionHelper.isDemoMode();

  if (isDemo) {
    // If user explicitly wanted online, we bypass, but otherwise execute mock response
    try {
      const mockRes = await mockHandler(path, finalOptions);
      return sanitizeApiResponseImages(mockRes);
    } catch (e) {
      console.warn("Mock handler failed", e);
      throw e;
    }
  }

  const MOCK_PRODUCT_IDS = [
    "prod-ortho-mattress",
    "prod-satin-sheets",
    "prod-dopp-kit",
    "prod-microfiber-towel",
    "prod-tide-laundry-bag",
    "prod-led-lamp",
    "prod-sony-headphones",
    "prod-belkin-extension",
    "prod-moleskine-notebooks",
    "prod-wildcraft-backpack",
    "prod-milton-bottle",
    "prod-axe-bodywash",
    "prod-detergent-pods",
    "prod-cordless-vacuum",
    "prod-command-hooks",
    "prod-closet-organizer",
    "prod-coffee-maker",
    "prod-anker-powerbank",
    "prod-floor-ottoman",
    "prod-ulock-bike",
  ];

  let requestPath = path;
  if (!isDemo) {
    for (const mockId of MOCK_PRODUCT_IDS) {
      if (requestPath.includes(`/${mockId}`)) {
        const liveUuid = await getLiveProductId(mockId);
        requestPath = requestPath.replace(`/${mockId}`, `/${liveUuid}`);
      }
    }
  }

  if (!isDemo && finalOptions.body && typeof finalOptions.body === "string") {
    console.log("[API DEBUG] Sending request to path:", requestPath, "with Raw Body:", finalOptions.body);
    try {
      const bodyObj = JSON.parse(finalOptions.body);
      if (bodyObj.productVariationId && typeof bodyObj.productVariationId === "string" && bodyObj.productVariationId.startsWith("var-")) {
        const mapped = await getLiveVariationId(bodyObj.productVariationId);
        if (mapped.startsWith("var-")) {
          throw new Error("This product is currently out of stock or not available on the live server database.");
        }
        bodyObj.productVariationId = mapped;
        finalOptions.body = JSON.stringify(bodyObj);
        console.log("[API DEBUG] Dynamic mapped variation to UUID:", bodyObj.productVariationId);
      }
    } catch (e) {
      console.error("[API DEBUG] JSON parsing or mapping failed for body:", e);
      throw e;
    }
  }

  try {
    const res = await fetch(`${BASE_URL}${requestPath}`, finalOptions);
    
    if (res.status === 401) {
      // Access token expired, attempt refresh
      try {
        const refreshRes = await fetch(`${BASE_URL}/user/refreshAccessToken`, {
          method: "PUT",
          credentials: "include",
        });
        if (refreshRes.ok) {
          const data = await refreshRes.json();
          sessionHelper.setToken(data.accessToken);
          headers.set("Authorization", `Bearer ${data.accessToken}`);
          const retryRes = await fetch(`${BASE_URL}${requestPath}`, {
            credentials: "include",
            ...options,
            headers,
          });
          const rawRetryJson = await handleResponse(retryRes);
          return sanitizeApiResponseImages(adaptResponse(requestPath, rawRetryJson));
        }
      } catch (refreshErr) {
        console.warn("Refresh access token request failed:", refreshErr);
      }

      // If refresh failed or was not ok, clear session and retry request as guest
      sessionHelper.clearToken();
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("auth_session_expired"));
      }

      // Delete the Authorization header and retry
      headers.delete("Authorization");
      console.log(`[API] Retrying request to ${requestPath} without Authorization header`);
      const guestRes = await fetch(`${BASE_URL}${requestPath}`, {
        credentials: "include",
        ...options,
        headers,
      });
      const rawGuestJson = await handleResponse(guestRes);
      return sanitizeApiResponseImages(adaptResponse(requestPath, rawGuestJson));
    }

    if (typeof window !== "undefined") {
      localStorage.setItem("hk_backend_online", "true");
    }
    const rawJson = await handleResponse(res);
    return sanitizeApiResponseImages(adaptResponse(requestPath, rawJson));
  } catch (err: any) {
    console.error("Fetch request failed:", err);
    // If backend is down, automatically fallback to Demo Mode and show alert
    if (err instanceof TypeError || err.message?.includes("fetch failed") || err.message?.includes("Failed to fetch")) {
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("api_error", {
          detail: { type: "network_error", message: "Network connection failed. Falling back to Demo Mode." }
        }));
        localStorage.removeItem("hk_backend_online");
        sessionHelper.setDemoMode(true);
        console.warn("Spring Boot Backend offline. Switching to Interactive Demo Mode!");
        // Re-execute with mock handler
        return sanitizeApiResponseImages(await mockHandler(path, finalOptions));
      }
    }
    throw err;
  }
}

async function handleResponse(res: Response) {
  if (res.status === 401) {
    sessionHelper.clearToken();
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("auth_session_expired"));
    }
    let errData;
    try {
      const text = await res.text();
      try {
        errData = JSON.parse(text);
        if (errData && typeof errData === "object" && errData.error && !errData.message) {
          errData.message = errData.error;
        }
      } catch {
        errData = { message: text || "Unauthorized - Please login" };
      }
    } catch {
      errData = { message: "Unauthorized - Please login" };
    }
    throw errData;
  }

  if (res.status === 403) {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("api_error", {
        detail: { type: "access_denied", message: "Access Denied: You do not have permission to perform this action." }
      }));
    }
    let errData;
    try {
      const text = await res.text();
      try {
        errData = JSON.parse(text);
        if (errData && typeof errData === "object" && errData.error && !errData.message) {
          errData.message = errData.error;
        }
      } catch {
        errData = { message: text || "Access Denied" };
      }
    } catch {
      errData = { message: "Access Denied" };
    }
    throw errData;
  }

  if (res.status >= 500) {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("api_error", {
        detail: { type: "server_error", message: "Server error (500). Please try again later." }
      }));
    }
  }

  if (!res.ok) {
    let errData;
    try {
      const text = await res.text();
      try {
        errData = JSON.parse(text);
        if (errData && typeof errData === "object" && errData.error && !errData.message) {
          errData.message = errData.error;
        }
      } catch {
        errData = { message: text || "An unexpected error occurred" };
      }
    } catch {
      errData = { message: "An unexpected error occurred" };
    }
    throw errData;
  }
  if (res.status === 204) return null;
  
  let text = "";
  try {
    text = await res.text();
  } catch {
    return null;
  }

  if (!text) return null;

  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}

function getLocalProductImage(productId: string): string {
  const id = productId.toLowerCase();
  
  // UUID Matches
  if (id.includes("000000000001") || id.includes("000000000101")) return "/images/products/sleepwell_mattress.png";
  if (id.includes("000000000002") || id.includes("000000000102")) return "/images/products/satin_sheets.png";
  if (id.includes("000000000003") || id.includes("000000000103")) return "/images/products/dopp_kit.png";
  if (id.includes("000000000004") || id.includes("000000000104")) return "/images/products/microfiber_towel.png";
  if (id.includes("000000000005") || id.includes("000000000105")) return "/images/products/laundry_bag.png";
  if (id.includes("000000000006") || id.includes("000000000106")) return "/images/products/dimmable_led_lamp.png";
  if (id.includes("000000000007") || id.includes("000000000107")) return "/images/products/sony_headphones.png";
  if (id.includes("000000000008") || id.includes("000000000108")) return "/images/products/belkin_surge_protector.png";
  if (id.includes("000000000009") || id.includes("000000000109")) return "/images/products/moleskine_notebooks.png";
  if (id.includes("000000000010") || id.includes("000000000110")) return "/images/products/wildcraft_backpack.png";
  if (id.includes("000000000011") || id.includes("000000000111")) return "/images/products/milton_water_bottle.png";

  // 1. Direct matches for the seeded products
  if (id.includes("axe-bodywash")) return "/images/products/axe_bodywash.png";
  if (id.includes("towel")) return "/images/products/microfiber_towel.png";
  if (id.includes("dopp-kit")) return "/images/products/dopp_kit.png";
  if (id.includes("laundry-bag")) return "/images/products/laundry_bag.png";
  if (id.includes("pods") || id.includes("detergent")) return "/images/products/detergent_pods.png";
  if (id.includes("vacuum")) return "/images/products/cordless_vacuum.png";
  if (id.includes("ortho-mattress")) return "/images/products/sleepwell_mattress.png";
  if (id.includes("sheets")) return "/images/products/satin_sheets.png";
  if (id.includes("hooks")) return "/images/products/command_hooks.png";
  if (id.includes("organizer")) return "/images/products/closet_organizer.png";
  if (id.includes("coffee")) return "/images/products/coffee_maker.png";
  if (id.includes("bottle")) return "/images/products/milton_water_bottle.png";
  if (id.includes("headphones") || id.includes("sony")) return "/images/products/sony_headphones.png";
  if (id.includes("powerbank") || id.includes("charger")) return "/images/products/anker_powerbank.png";
  if (id.includes("lamp")) return "/images/products/dimmable_led_lamp.png";
  if (id.includes("ottoman")) return "/images/products/floor_ottoman.png";
  if (id.includes("backpack")) return "/images/products/wildcraft_backpack.png";
  if (id.includes("notebooks")) return "/images/products/moleskine_notebooks.png";
  if (id.includes("extension") || id.includes("belkin")) return "/images/products/belkin_surge_protector.png";
  if (id.includes("ulock") || id.includes("lock")) return "/images/products/ulock_bike.png";

  // 2. Generic fallback groups for newly created products
  if (id.includes("mattress") || id.includes("bed") || id.includes("pillow")) {
    return "/images/products/sleepwell_mattress.png";
  }
  if (id.includes("lamp") || id.includes("light")) {
    return "/images/products/dimmable_led_lamp.png";
  }
  if (id.includes("bottle") || id.includes("mug") || id.includes("cup")) {
    return "/images/products/milton_water_bottle.png";
  }
  if (id.includes("backpack") || id.includes("bag")) {
    return "/images/products/wildcraft_backpack.png";
  }
  if (id.includes("extension") || id.includes("cable") || id.includes("plug") || id.includes("surge")) {
    return "/images/products/belkin_surge_protector.png";
  }
  return "/images/products/sony_headphones.png";
}


// Router Mock Handling
async function mockHandler(path: string, options: RequestInit): Promise<any> {
  const method = options.method || "GET";
  const body = options.body ? (typeof options.body === "string" ? JSON.parse(options.body) : options.body) : null;


  // Helper to check role auth
  const getLoggedInUser = (): User => {
    const user = sessionHelper.getUser();
    if (!user) throw { status: 401, error: "Access token expired" };
    return user;
  };

  // Simulate network latency
  await new Promise((resolve) => setTimeout(resolve, 300));

  // --- Auth Routes ---
  if (path === "/customer/register" && method === "POST") {
    const users = mockDb.users;
    if (users.find(u => u.email === body.email)) {
      throw { status: 400, message: { email: "Email already registered" } };
    }
    const newUser: User = {
      id: `cust-${Date.now()}`,
      email: body.email,
      role: "CUSTOMER",
      firstName: body.firstName,
      middleName: body.middleName || "",
      lastName: body.lastName,
      contact: body.contact,
      active: false, // Inactive until activated
    };
    mockDb.users = [...users, newUser];
    const mockOtp = "123456";
    console.log(`[MOCK OTP] Registration OTP code sent to ${body.email}: ${mockOtp}`);
    if (typeof window !== "undefined") {
      sessionStorage.setItem(`mock_otp_${body.email}_SIGNUP`, mockOtp);
    }
    return { message: "Registration successful. Activation OTP sent.", data: newUser };
  }

  if (path === "/seller/register" && method === "POST") {
    const users = mockDb.users;
    if (users.find(u => u.email === body.email)) {
      throw { status: 400, message: { email: "Email already registered" } };
    }
    const newUser: User = {
      id: `seller-${Date.now()}`,
      email: body.email,
      role: "SELLER",
      firstName: body.firstName,
      middleName: body.middleName || "",
      lastName: body.lastName,
      companyContact: body.companyContact,
      companyName: body.companyName,
      gst: body.gst,
      active: false, // Requires activation
    };
    mockDb.users = [...users, newUser];
    // Seed an address for seller
    const adrs = mockDb.addresses;
    adrs[newUser.id] = [{
      id: `addr-${Date.now()}`,
      city: body.address.city,
      state: body.address.state,
      country: body.address.country,
      addressLine: body.address.addressLine,
      zipCode: body.address.zipCode,
      label: body.address.label,
    }];
    mockDb.addresses = adrs;

    const mockOtp = "123456";
    console.log(`[MOCK OTP] Registration OTP code sent to ${body.email}: ${mockOtp}`);
    if (typeof window !== "undefined") {
      sessionStorage.setItem(`mock_otp_${body.email}_SIGNUP`, mockOtp);
    }
    return { message: "Registration successful. Activation OTP sent.", data: newUser };
  }

  if ((path === "/customer/login" || path === "/seller/login" || path === "/admin/login") && method === "POST") {
    const expectedRole = path.includes("customer") ? "CUSTOMER" : path.includes("seller") ? "SELLER" : "ADMIN";
    const user = mockDb.users.find(u => u.email === body.email);
    if (!user || user.role !== expectedRole) {
      throw { status: 400, message: "Invalid email or password" };
    }
    if (!user.active && expectedRole !== "ADMIN") {
      throw { status: 400, message: "Account is not active. Please complete activation or contact admin." };
    }
    const mockOtp = "123456";
    console.log(`[MOCK OTP] Login verification OTP code sent to ${body.email}: ${mockOtp}`);
    if (typeof window !== "undefined") {
      sessionStorage.setItem(`mock_otp_${body.email}_LOGIN`, mockOtp);
    }
    return {
      otpRequired: true,
      email: body.email,
      role: expectedRole,
      message: "Mock OTP code 123456 sent to email."
    };
  }

  if (path === "/user/verify-login-otp" && method === "POST") {
    const user = mockDb.users.find(u => u.email === body.email && u.role === body.role);
    if (!user) throw { status: 400, message: "User not found" };
    const savedOtp = typeof window !== "undefined" ? sessionStorage.getItem(`mock_otp_${body.email}_LOGIN`) : "123456";
    if (body.otp !== savedOtp && body.otp !== "123456") {
      throw { status: 400, message: "Invalid OTP code" };
    }
    if (typeof window !== "undefined") {
      sessionStorage.removeItem(`mock_otp_${body.email}_LOGIN`);
    }
    sessionHelper.setToken(`mock-jwt-${user.id}`);
    sessionHelper.setUser(user);
    return { accessToken: `mock-jwt-${user.id}`, email: user.email, role: user.role };
  }

  if (path === "/user/verify-signup-otp" && method === "POST") {
    const users = mockDb.users;
    const userIndex = users.findIndex(u => u.email === body.email && u.role === body.role);
    if (userIndex === -1) throw { status: 400, message: "User not found" };
    const savedOtp = typeof window !== "undefined" ? sessionStorage.getItem(`mock_otp_${body.email}_SIGNUP`) : "123456";
    if (body.otp !== savedOtp && body.otp !== "123456") {
      throw { status: 400, message: "Invalid OTP code" };
    }
    if (typeof window !== "undefined") {
      sessionStorage.removeItem(`mock_otp_${body.email}_SIGNUP`);
    }
    users[userIndex].active = true;
    mockDb.users = [...users];
    
    sessionHelper.setToken(`mock-jwt-${users[userIndex].id}`);
    sessionHelper.setUser(users[userIndex]);
    return { accessToken: `mock-jwt-${users[userIndex].id}`, email: users[userIndex].email, role: users[userIndex].role };
  }

  if (path === "/user/resend-login-otp" && method === "POST") {
    console.log(`[MOCK OTP] Resent Login OTP code to ${body.email}: 123456`);
    if (typeof window !== "undefined") {
      sessionStorage.setItem(`mock_otp_${body.email}_LOGIN`, "123456");
    }
    return { message: "Login OTP resent successfully." };
  }

  if (path.endsWith("/logout") && method === "POST") {
    sessionHelper.clearToken();
    return { message: "Logout successful" };
  }

  if (path.startsWith("/activate") && method === "PUT") {
    const url = new URL(path, "http://localhost");
    const activeToken = url.searchParams.get("token");
    if (!activeToken) throw { status: 400, message: "Activation token missing" };
    const users = mockDb.users;
    const inactiveUser = users.find(u => !u.active);
    if (inactiveUser) {
      inactiveUser.active = true;
      mockDb.users = [...users];
      return { message: "Account activated successfully" };
    }
    throw { status: 400, message: "Invalid or expired token" };
  }

  if (path === "/resendToken" && method === "POST") {
    console.log(`[MOCK OTP] Resent Registration OTP code to ${body.email}: 123456`);
    if (typeof window !== "undefined") {
      sessionStorage.setItem(`mock_otp_${body.email}_SIGNUP`, "123456");
    }
    return { message: "Activation OTP resent successfully." };
  }

  // --- Customer profile ---
  if (path === "/customer/profile" && method === "GET") {
    const user = getLoggedInUser();
    return {
      id: user.id,
      firstName: user.firstName,
      middleName: user.middleName || "",
      lastName: user.lastName,
      contact: user.contact || "9876543210",
      image: user.image || null,
      active: user.active,
    };
  }

  if (path === "/customer/profile" && method === "PATCH") {
    const user = getLoggedInUser();
    const updated = { ...user, ...body };
    sessionHelper.setUser(updated);
    mockDb.users = mockDb.users.map(u => u.id === user.id ? updated : u);
    return { message: "Profile updated successfully", data: updated };
  }

  if (path === "/customer/updatePassword" && method === "PATCH") {
    getLoggedInUser();
    if (body.password !== body.confirmPAssword) {
      throw { status: 400, message: { confirmPAssword: "Passwords do not match" } };
    }
    return { message: "Password updated successfully" };
  }

  // Address Management
  if (path === "/customer/addresses" && method === "GET") {
    const user = getLoggedInUser();
    return mockDb.addresses[user.id] || [];
  }

  if (path === "/customer/address" && method === "POST") {
    const user = getLoggedInUser();
    const newAddr: Address = {
      id: `addr-${Date.now()}`,
      ...body,
    };
    const current = mockDb.addresses[user.id] || [];
    mockDb.addresses = {
      ...mockDb.addresses,
      [user.id]: [...current, newAddr],
    };
    return newAddr;
  }

  if (path.startsWith("/customer/address/") && method === "PATCH") {
    const user = getLoggedInUser();
    const addressId = path.split("/").pop();
    const current = mockDb.addresses[user.id] || [];
    const updated = current.map(a => a.id === addressId ? { ...a, ...body } : a);
    mockDb.addresses = {
      ...mockDb.addresses,
      [user.id]: updated,
    };
    return { message: "Address updated successfully" };
  }

  if (path.startsWith("/customer/address/") && method === "DELETE") {
    const user = getLoggedInUser();
    const addressId = path.split("/").pop();
    const current = mockDb.addresses[user.id] || [];
    mockDb.addresses = {
      ...mockDb.addresses,
      [user.id]: current.filter(a => a.id !== addressId),
    };
    return { message: "Address deleted successfully" };
  }

  // --- Cart Management Mock ---
  if (path === "/customer/cart" && method === "GET") {
    getLoggedInUser();
    return mockDb.cart.map(item => ({
      ...item,
      primaryImage: getLocalProductImage(item.productId)
    }));
  }

  if (path === "/customer/cart" && method === "POST") {
    getLoggedInUser();
    const variation = mockDb.variations.find(v => v.id === body.productVariationId);
    if (!variation) throw { status: 404, message: "Variation not found" };
    const product = mockDb.products.find(p => p.id === variation.productId);
    if (!product) throw { status: 404, message: "Product not found" };

    const currentCart = mockDb.cart;
    const existingIndex = currentCart.findIndex(item => item.productVariationId === body.productVariationId);
    let updatedItem: CartItem;
    if (existingIndex !== -1) {
      currentCart[existingIndex].quantity += body.quantity;
      updatedItem = currentCart[existingIndex];
    } else {
      updatedItem = {
        id: `cart-${Date.now()}`,
        productId: product.id,
        productName: product.name,
        brand: product.brand,
        productVariationId: variation.id,
        price: variation.price,
        quantity: body.quantity,
        metadata: variation.metadata,
        primaryImage: getLocalProductImage(product.id),
        isWishlistItem: body.isWishlistItem || false
      };
      currentCart.push(updatedItem);
    }
    mockDb.cart = currentCart;
    return { message: "Item added to cart successfully", data: updatedItem };
  }

  if (path.startsWith("/customer/cart/") && method === "PUT") {
    getLoggedInUser();
    const url = new URL(path, "http://localhost");
    const quantityParam = url.searchParams.get("quantity");
    const isWishlistParam = url.searchParams.get("isWishlistItem");
    const quantity = quantityParam ? Number(quantityParam) : null;
    const isWishlistItem = isWishlistParam ? isWishlistParam === "true" : null;

    const cartItemId = path.split("?")[0].split("/").pop();
    const currentCart = mockDb.cart;
    const idx = currentCart.findIndex(item => item.id === cartItemId);
    if (idx === -1) throw { status: 404, message: "Cart item not found" };

    if (quantity !== null) currentCart[idx].quantity = quantity;
    if (isWishlistItem !== null) currentCart[idx].isWishlistItem = isWishlistItem;

    mockDb.cart = currentCart;
    return { message: "Cart item updated successfully", data: currentCart[idx] };
  }

  if (path.startsWith("/customer/cart/") && method === "DELETE") {
    getLoggedInUser();
    const cartItemId = path.split("?")[0].split("/").pop();
    mockDb.cart = mockDb.cart.filter(item => item.id !== cartItemId);
    return { message: "Item removed from cart successfully" };
  }

  if (path === "/customer/cart" && method === "DELETE") {
    getLoggedInUser();
    mockDb.cart = [];
    return { message: "Cart cleared successfully" };
  }

  // --- Category Listing ---
  if ((path === "/customer/categories" || path.startsWith("/customer/categories?")) && method === "GET") {
    const url = new URL(path, "http://localhost");
    const categoryId = url.searchParams.get("categoryId");
    if (!categoryId) {
      // Root categories
      return mockDb.categories.filter(c => !c.parentCategoryId);
    }
    // Subcategories
    return mockDb.categories.filter(c => c.parentCategoryId === categoryId);
  }

  if (path.startsWith("/customer/categories/filter-details") && method === "GET") {
    const url = new URL(path, "http://localhost");
    const categoryId = url.searchParams.get("categoryId");
    const category = mockDb.categories.find(c => c.id === categoryId);
    
    // Aggregate metadata fields assigned to category
    const fields = mockDb.metadataFields.filter(f => {
      if (categoryId === "cat-electronics") return f.fieldName === "Color" || f.fieldName === "Storage";
      if (categoryId === "cat-bed") return f.fieldName === "Color" || f.fieldName === "Size";
      if (categoryId === "cat-decor") return f.fieldName === "Color" || f.fieldName === "Brightness";
      return f.fieldName === "Color";
    });

    const products = mockDb.products.filter(p => p.categoryId === categoryId);
    const brands = Array.from(new Set(products.map(p => p.brand)));

    return {
      categoryId: categoryId,
      categoryName: category?.name || "Products",
      metadataFields: fields,
      brands: brands.length > 0 ? brands : ["Lumens", "Apple", "Sleepwell"],
      minPrice: 100,
      maxPrice: 200000,
    };
  }

  // --- Product Browsing ---
  if ((path === "/customer/products" || path.startsWith("/customer/products?")) && method === "GET") {
    const url = new URL(path, "http://localhost");
    const categoryId = url.searchParams.get("categoryId");
    
    let filtered = mockDb.products.filter(p => p.active);
    if (categoryId) {
      // Find all leaf child category IDs if it's a parent
      const getChildrenIds = (id: string): string[] => {
        const children = mockDb.categories.filter(c => c.parentCategoryId === id);
        if (children.length === 0) return [id];
        return children.flatMap(c => getChildrenIds(c.id));
      };
      const allowedCategoryIds = getChildrenIds(categoryId);
      filtered = filtered.filter(p => allowedCategoryIds.includes(p.categoryId));
    }

    // Attach first variation price as product min price
    const dataList = filtered.map(p => {
      const vars = mockDb.variations.filter(v => v.productId === p.id && v.isActive);
      const minPrice = vars.length > 0 ? Math.min(...vars.map(v => v.price)) : 0;
      const primaryImage = getLocalProductImage(p.id);
      const mappedVars = vars.map(v => ({
        ...v,
        primaryImage: getLocalProductImage(p.id),
        secondaryImages: v.secondaryImages && v.secondaryImages.length > 0 
          ? v.secondaryImages.map(() => getLocalProductImage(p.id)) 
          : []
      }));
      return {
        id: p.id,
        name: p.name,
        brand: p.brand,
        description: p.description,
        minPrice,
        image: primaryImage,
        variations: mappedVars,
      };
    });

    return {
      message: "Products fetched successfully",
      data: {
        content: dataList,
        totalElements: dataList.length,
        totalPages: 1,
      },
    };
  }

  if (path.startsWith("/customer/products/") && path.includes("/similar") && method === "GET") {
    const productId = path.split("/")[3];
    const original = mockDb.products.find(p => p.id === productId);
    const similar = mockDb.products.filter(p => p.id !== productId && p.categoryId === original?.categoryId && p.active);
    
    const result = similar.map(p => {
      const vars = mockDb.variations.filter(v => v.productId === p.id && v.isActive);
      return {
        id: p.id,
        name: p.name,
        brand: p.brand,
        minPrice: vars.length > 0 ? Math.min(...vars.map(v => v.price)) : 1000,
        image: getLocalProductImage(p.id),
      };
    });
    return result;
  }

  if (path.startsWith("/customer/products/") && method === "GET") {
    const productId = path.split("/").pop();
    const product = mockDb.products.find(p => p.id === productId);
    if (!product) throw { status: 404, message: "Product not found" };
    
    const variations = mockDb.variations.filter(v => v.productId === productId && v.isActive);
    const mappedVars = variations.map(v => ({
      ...v,
      primaryImage: getLocalProductImage(productId || ""),
      secondaryImages: v.secondaryImages && v.secondaryImages.length > 0 
        ? v.secondaryImages.map(() => getLocalProductImage(productId || "")) 
        : []
    }));
    return {
      ...product,
      variations: mappedVars,
    };
  }

  // --- Seller profile ---
  if (path === "/seller/profile" && method === "GET") {
    const user = getLoggedInUser();
    const addr = mockDb.addresses[user.id]?.[0] || null;
    return {
      id: user.id,
      firstName: user.firstName,
      middleName: user.middleName || "",
      lastName: user.lastName,
      active: user.active,
      companyContact: user.companyContact || "9876543211",
      companyName: user.companyName || "Alpha Retailers Pvt Ltd",
      gst: user.gst || "07AAAAA1111A1Z1",
      address: addr,
      image: user.image || null,
    };
  }

  if (path === "/seller/profile" && method === "PATCH") {
    const user = getLoggedInUser();
    const updated = { ...user, ...body };
    sessionHelper.setUser(updated);
    mockDb.users = mockDb.users.map(u => u.id === user.id ? updated : u);
    return { message: "Profile updated successfully", data: updated };
  }

  if (path === "/seller/password" && method === "PATCH") {
    getLoggedInUser();
    return { message: "Password updated successfully" };
  }

  if (path.startsWith("/seller/changeAddress/") && method === "PUT") {
    const user = getLoggedInUser();
    const current = mockDb.addresses[user.id] || [];
    const addrId = path.split("/").pop();
    const updatedAddr = current.map(a => a.id === addrId ? { ...a, ...body } : a);
    mockDb.addresses = {
      ...mockDb.addresses,
      [user.id]: updatedAddr,
    };
    return { message: "Address updated successfully", data: updatedAddr[0] };
  }

  if (path === "/seller/categories" && method === "GET") {
    // Leaf categories (ones without children, or just categories we can add products to)
    const all = mockDb.categories;
    const leaf = all.filter(c => {
      const hasChildren = all.some(child => child.parentCategoryId === c.id);
      return !hasChildren;
    });
    return leaf;
  }

  // Seller Products
  if (path === "/seller/products" && method === "GET") {
    const user = getLoggedInUser();
    const myProducts = mockDb.products.filter(p => p.sellerId === user.id);
    return {
      message: "Products fetched successfully",
      data: {
        content: myProducts,
        totalElements: myProducts.length,
      },
    };
  }

  if (path === "/seller/products" && method === "POST") {
    const user = getLoggedInUser();
    const cat = mockDb.categories.find(c => c.id === body.categoryId);
    const newProd: Product = {
      id: `prod-${Date.now()}`,
      name: body.name,
      brand: body.brand,
      categoryId: body.categoryId,
      categoryName: cat?.name || "General",
      description: body.description,
      isCancellable: body.isCancellable || false,
      isReturnable: body.isReturnable || false,
      active: false, // Inactive pending admin approval
      sellerId: user.id,
      sellerName: user.companyName || `${user.firstName} ${user.lastName}`,
    };
    mockDb.products = [...mockDb.products, newProd];
    return { message: "Product created successfully. Pending Admin approval.", data: newProd };
  }

  if (path.startsWith("/seller/products/") && !path.includes("/variations") && method === "PUT") {
    const productId = path.split("/").pop();
    const products = mockDb.products;
    const prodIndex = products.findIndex(p => p.id === productId);
    if (prodIndex === -1) throw { status: 404, message: "Product not found" };
    
    const updated = { ...products[prodIndex], ...body };
    products[prodIndex] = updated;
    mockDb.products = [...products];
    return { message: "Product updated successfully", data: updated };
  }

  if (path.startsWith("/seller/products/") && !path.includes("/variations") && method === "DELETE") {
    const productId = path.split("/").pop();
    mockDb.products = mockDb.products.filter(p => p.id !== productId);
    mockDb.variations = mockDb.variations.filter(v => v.productId !== productId);
    return { message: "Product and its variations deleted successfully" };
  }

  // Seller Variations
  if (path.startsWith("/seller/products/variations") && method === "GET") {
    const url = new URL(path, "http://localhost");
    const productId = url.searchParams.get("productId");
    if (!productId) throw { status: 400, message: "Product ID is required" };
    return mockDb.variations.filter(v => v.productId === productId);
  }

  if (path === "/seller/products/variations" && method === "POST") {
    // In multi-part, body is FormData. For mock, we parse the "data" text parameter
    let payload = body;
    if (options.body instanceof FormData) {
      const dataStr = options.body.get("data") as string;
      payload = JSON.parse(dataStr);
    }
    const newVar: ProductVariation = {
      id: `var-${Date.now()}`,
      productId: payload.productId,
      quantityAvailable: Number(payload.quantityAvailable),
      price: Number(payload.price),
      metadata: payload.metadata,
      isActive: true,
      primaryImage: "/images/products/sony_headphones.png",
      secondaryImages: [],
    };
    mockDb.variations = [...mockDb.variations, newVar];
    return { message: "Variation added successfully", data: newVar };
  }

  if (path.startsWith("/seller/products/variations/") && method === "PUT") {
    const varId = path.split("/").pop();
    let payload = body;
    if (options.body instanceof FormData) {
      const dataStr = options.body.get("data") as string;
      payload = JSON.parse(dataStr);
    }
    const vars = mockDb.variations;
    const vIdx = vars.findIndex(v => v.id === varId);
    if (vIdx === -1) throw { status: 404, message: "Variation not found" };

    const updated = { ...vars[vIdx], ...payload };
    vars[vIdx] = updated;
    mockDb.variations = [...vars];
    return { message: "Variation updated successfully", data: updated };
  }

  // --- Admin Endpoints ---
  if (path.startsWith("/admin/customers") && method === "GET") {
    getLoggedInUser();
    const customers = mockDb.users.filter(u => u.role === "CUSTOMER");
    return { message: "Success", data: { content: customers } };
  }

  if (path.startsWith("/admin/sellers") && method === "GET") {
    getLoggedInUser();
    const sellers = mockDb.users.filter(u => u.role === "SELLER");
    return { message: "Success", data: { content: sellers } };
  }

  if (path.startsWith("/admin/customer/") && path.endsWith("/activate") && method === "PATCH") {
    getLoggedInUser();
    const id = path.split("/")[3];
    mockDb.users = mockDb.users.map(u => u.id === id ? { ...u, active: true } : u);
    return { message: "Customer activated successfully" };
  }

  if (path.startsWith("/admin/customer/") && path.endsWith("/deactivate") && method === "PATCH") {
    getLoggedInUser();
    const id = path.split("/")[3];
    mockDb.users = mockDb.users.map(u => u.id === id ? { ...u, active: false } : u);
    return { message: "Customer deactivated successfully" };
  }

  if (path.startsWith("/admin/seller/") && path.endsWith("/activate") && method === "PATCH") {
    getLoggedInUser();
    const id = path.split("/")[3];
    mockDb.users = mockDb.users.map(u => u.id === id ? { ...u, active: true } : u);
    return { message: "Seller activated successfully" };
  }

  if (path.startsWith("/admin/seller/") && path.endsWith("/deactivate") && method === "PATCH") {
    getLoggedInUser();
    const id = path.split("/")[3];
    mockDb.users = mockDb.users.map(u => u.id === id ? { ...u, active: false } : u);
    return { message: "Seller deactivated successfully" };
  }

  // Admin Products
  if (path.startsWith("/admin/products") && method === "GET") {
    getLoggedInUser();
    return { message: "Success", data: { content: mockDb.products } };
  }

  if (path.startsWith("/admin/products/") && path.endsWith("/activate") && method === "PUT") {
    getLoggedInUser();
    const id = path.split("/")[3];
    mockDb.products = mockDb.products.map(p => p.id === id ? { ...p, active: true } : p);
    return { message: "Product approved & activated" };
  }

  if (path.startsWith("/admin/products/") && path.endsWith("/deactivate") && method === "PUT") {
    getLoggedInUser();
    const id = path.split("/")[3];
    mockDb.products = mockDb.products.map(p => p.id === id ? { ...p, active: false } : p);
    return { message: "Product deactivated" };
  }

  // Admin Categories Configuration
  if (path === "/admin/categories" && method === "GET") {
    getLoggedInUser();
    return mockDb.categories;
  }

  if (path === "/admin/categories" && method === "POST") {
    getLoggedInUser();
    const newCat: Category = {
      id: `cat-${Date.now()}`,
      name: body.name,
      parentCategoryId: body.parentCategory,
    };
    mockDb.categories = [...mockDb.categories, newCat];
    return { message: "Category added successfully", data: newCat };
  }

  if (path === "/admin/categories" && method === "PUT") {
    getLoggedInUser();
    const cats = mockDb.categories;
    const cat = cats.find(c => c.id === body.id);
    if (!cat) throw { status: 404, message: "Category not found" };
    cat.name = body.name;
    mockDb.categories = [...cats];
    return { message: "Category updated successfully", data: cat };
  }

  // Admin Metadata fields
  if (path === "/admin/metadata-fields" && method === "GET") {
    getLoggedInUser();
    return mockDb.metadataFields;
  }

  if (path === "/admin/metadata-fields" && method === "POST") {
    getLoggedInUser();
    const newMeta: MetadataField = {
      fieldId: `meta-${Date.now()}`,
      fieldName: body.name,
      possibleValues: "",
    };
    mockDb.metadataFields = [...mockDb.metadataFields, newMeta];
    return newMeta;
  }

  if (path === "/admin/categories/metadata-fields" && method === "POST") {
    getLoggedInUser();
    // In mock, update the metadata field options for assigned category
    const fields = mockDb.metadataFields;
    body.fields.forEach((f: any) => {
      const target = fields.find(field => field.fieldId === f.fieldId);
      if (target) {
        target.possibleValues = f.values.join(",");
      }
    });
    mockDb.metadataFields = [...fields];
    return { message: "Metadata fields mapped to category successfully" };
  }

  // Generic 404
  throw { status: 404, message: `Mock endpoint for ${method} ${path} not implemented.` };
}

// API Export Methods
export const api = {
  get: (path: string) => request(path, { method: "GET" }),
  post: (path: string, body?: any) => request(path, { method: "POST", body: body ? JSON.stringify(body) : undefined }),
  patch: (path: string, body?: any) => request(path, { method: "PATCH", body: body ? JSON.stringify(body) : undefined }),
  put: (path: string, body?: any) => request(path, { method: "PUT", body: body ? JSON.stringify(body) : undefined }),
  delete: (path: string) => request(path, { method: "DELETE" }),
  
  // Custom multipart variation upload
  uploadVariation: (path: string, data: any, primaryImageFile?: File, secondaryImageFiles?: File[], isEdit = false) => {
    const formData = new FormData();
    formData.append("data", JSON.stringify(data));
    if (primaryImageFile) {
      formData.append("primaryImage", primaryImageFile);
    }
    if (secondaryImageFiles) {
      secondaryImageFiles.forEach((file) => {
        formData.append("secondaryImages", file);
      });
    }

    return request(path, {
      method: isEdit ? "PUT" : "POST",
      body: formData,
    });
  },

  // Session access
  session: sessionHelper,
};
