import { NextResponse } from "next/server";

// Hardcoded catalog corresponding to the Mock Database in src/lib/api.ts
const PRODUCTS_CATALOG = [
  {
    id: "prod-axe-bodywash",
    name: "Axe Phoenix Body Wash for Men (Pack of 3)",
    brand: "Axe",
    price: 499.00,
    marketPrice: 549.00,
    description: "Axe Phoenix Body wash leaves you feeling clean, fresh, and smelling like refreshing mint and rosemary. Specially formulated for a quick, clarifying campus shower.",
    category: "Bath & Personal"
  },
  {
    id: "prod-microfiber-towel",
    name: "Premium Microfiber Towel Set (2-Piece)",
    brand: "Solimo",
    price: 399.00,
    marketPrice: 499.00,
    description: "Super absorbent, ultra quick-drying microfiber towels that are light on the skin and highly compact. Perfect for tight hostel drying spaces.",
    category: "Bath & Personal"
  },
  {
    id: "prod-dopp-kit",
    name: "Water-Resistant Canvas Dopp Kit Toiletries Bag",
    brand: "Solimo",
    price: 549.00,
    marketPrice: 699.00,
    description: "Spacious toiletries travel bag with water-resistant lining, multi-compartment dividers, and a sturdy handle. Organize all your personal grooming essentials.",
    category: "Bath & Personal"
  },
  {
    id: "prod-tide-laundry-bag",
    name: "Heavy-Duty Mesh Laundry Bag with Drawstring",
    brand: "Tide",
    price: 249.00,
    marketPrice: 349.00,
    description: "Durable and breathable mesh laundry bag that holds up to 3 loads of college clothes. Keeps your dirty laundry ventilated and organized.",
    category: "Cleaning"
  },
  {
    id: "prod-detergent-pods",
    name: "Tide 3-in-1 Laundry Detergent Pods (42 Count)",
    brand: "Tide",
    price: 899.00,
    marketPrice: 999.00,
    description: "Tide PODS is a 3-in-1 laundry solution: detergent, stain remover, and color protector. Super convenient for hostel washing machines.",
    category: "Cleaning"
  },
  {
    id: "prod-cordless-vacuum",
    name: "Dyson V8 Origin Cordless Stick Vacuum Cleaner",
    brand: "Dyson",
    price: 28999.00,
    marketPrice: 32900.00,
    description: "Powerful, lightweight cordless vacuum engineered for deep cleaning hostel carpets, hard floors, and tight room corners. Converts easily to a handheld vacuum.",
    category: "Cleaning"
  },
  {
    id: "prod-ortho-mattress",
    name: "Sleepwell Orthopedic Memory Foam Cot Mattress",
    brand: "Sleepwell",
    price: 3899.00,
    marketPrice: 4599.00,
    description: "Premium single orthopedic mattress designed to fit standard hostel cots. High-density responsive foam provides exceptional posture support.",
    category: "Bed"
  },
  {
    id: "prod-satin-sheets",
    name: "Cotton Satin Single Bedsheet & Pillowcase Set",
    brand: "Bombay Dyeing",
    price: 799.00,
    marketPrice: 999.00,
    description: "Luxurious, breathable cotton satin bedsheet with matching pillowcase. High thread count ensures cooling comfort during intense study semesters.",
    category: "Bed"
  },
  {
    id: "prod-command-hooks",
    name: "3M Command Damage-Free Utility Hooks (12-Pack)",
    brand: "3M",
    price: 199.00,
    marketPrice: 249.00,
    description: "Adhesive hooks that hold strongly and remove cleanly without damaging hostel walls. Perfect for keys, headphones, jackets, and towels.",
    category: "Storage"
  },
  {
    id: "prod-closet-organizer",
    name: "Solimo 5-Shelf Hanging Wardrobe Closet Organizer",
    brand: "Solimo",
    price: 499.00,
    marketPrice: 599.00,
    description: "Fabric shelves that hang directly inside narrow wardrobes. Maximizes closet space to store shirts, trousers, socks, and study documents neatly.",
    category: "Storage"
  },
  {
    id: "prod-coffee-maker",
    name: "Keurig K-Mini Single Serve Pod Coffee Maker",
    brand: "Keurig",
    price: 5999.00,
    marketPrice: 6999.00,
    description: "Ultra-compact single-serve coffeemaker that fits comfortably on any desk. Brews standard coffee pods in under 2 minutes for late-night classes.",
    category: "Kitchen & Dining"
  },
  {
    id: "prod-milton-bottle",
    name: "Milton Thermosteel Insulated Steel Water Bottle",
    brand: "Milton",
    price: 799.00,
    marketPrice: 999.00,
    description: "Double-walled vacuum insulated hot & cold water bottle. Keeps water icy cold or piping hot for up to 24 hours. Durable and leak-proof.",
    category: "Kitchen & Dining"
  },
  {
    id: "prod-sony-headphones",
    name: "Sony WH-1000XM4 Active Noise Canceling Headphones",
    brand: "Sony",
    price: 19999.00,
    marketPrice: 22999.00,
    description: "Industry-leading active noise canceling headphones. Block out roommate noise and focus on lectures or study playlists. 30-hour battery life.",
    category: "Electronics"
  },
  {
    id: "prod-anker-powerbank",
    name: "Anker PowerCore 10000mAh Portable Phone Charger",
    brand: "Anker",
    price: 1899.00,
    marketPrice: 2299.00,
    description: "Ultra-compact, light high-speed phone power bank. Fits inside backpacks and pocket sleeves, ensuring your phone stays charged on campus.",
    category: "Electronics"
  },
  {
    id: "prod-led-lamp",
    name: "Dimmable LED Desk Lamp with USB Charger Port",
    brand: "Lumens",
    price: 999.00,
    marketPrice: 1499.00,
    description: "Flexible dimmable desk lamp with 3 color temperatures, LCD calendar display, clock, and built-in USB ports to recharge your gadgets.",
    category: "Décor & Furniture"
  },
  {
    id: "prod-floor-ottoman",
    name: "Solimo Cozy Tufted Floor Cushion Ottoman Seat",
    brand: "Solimo",
    price: 1199.00,
    marketPrice: 1499.00,
    description: "Plush, tufted round floor ottoman cushion. Provides extra comfortable seating on the floor for roommates during late night group projects.",
    category: "Décor & Furniture"
  },
  {
    id: "prod-wildcraft-backpack",
    name: "Wildcraft Alpinist 45L Water-Resistant Backpack",
    brand: "Wildcraft",
    price: 2499.00,
    marketPrice: 2999.00,
    description: "Ergonomic, spacious college backpack with water-resistant polyester canvas. Multi-compartment layouts safely hold laptops up to 16 inches.",
    category: "For Class"
  },
  {
    id: "prod-moleskine-notebooks",
    name: "Moleskine Classic Hardcover Notebooks (3-Pack)",
    brand: "Moleskine",
    price: 1499.00,
    marketPrice: 1899.00,
    description: "Premium acid-free ruled notebooks with thick ivory sheets, elastic closures, and expandable back pockets. The gold standard for class drafting.",
    category: "For Class"
  },
  {
    id: "prod-belkin-extension",
    name: "Belkin 4-Outlet Surge Protector Extension Cord",
    brand: "Belkin",
    price: 1299.00,
    marketPrice: 1599.00,
    description: "Ideal for expanding wall outlets in older hostel dorms. Heavy-duty 2-meter cable with individual safety shutters and indicator switches.",
    category: "Extras"
  },
  {
    id: "prod-ulock-bike",
    name: "Decathlon Heavy-Duty Steel Bike U-Lock",
    brand: "Decathlon",
    price: 899.00,
    marketPrice: 1099.00,
    description: "High-security anti-pick hardened steel U-lock to lock bicycles, scooters, or cabinets safely on campus grounds.",
    category: "Extras"
  }
];

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();
    const lastUserMessage = [...messages].reverse().find(m => m.role === "user")?.content || "";

    const apiKey = process.env.GEMINI_API_KEY;

    if (apiKey) {
      try {
        const payload = {
          contents: messages.map((m: any) => ({
            role: m.role === "assistant" ? "model" : "user",
            parts: [{ text: m.content }]
          })),
          systemInstruction: {
            parts: [{
              text: `You are the HostelKart AI Assistant, a helpful conversational AI designed for university students.
              You can answer ANY general questions, assist with homework, writing, coding, or general discussion just like ChatGPT.
              
              Rules:
              1. If the user asks about hostel utilities, study gear, bedding, or product recommendations, ground your recommendations ONLY in the catalog below. Do not make up products.
              2. For comparative queries, mention that HostelKart offers the best value compared to typical market prices.
              3. You MUST respond ONLY in structured JSON format matching this schema:
              {
                "reply": "your conversational response or answer here...",
                "products": [
                  {
                    "id": "matching-prod-id",
                    "name": "Exact Name",
                    "brand": "Brand",
                    "price": 123.00,
                    "marketPrice": 145.00,
                    "description": "Short description..."
                  }
                ],
                "suggestedActions": ["Follow up query 1", "Follow up query 2"]
              }
              If the query is a general query (like coding, coding help, or general discussion) and does not relate to any products in the catalog, leave the "products" array empty.
              
              Catalog:
              ${JSON.stringify(PRODUCTS_CATALOG, null, 2)}`
            }]
          },
          generationConfig: {
            responseMimeType: "application/json",
            responseSchema: {
              type: "OBJECT",
              properties: {
                reply: { type: "STRING" },
                products: {
                  type: "ARRAY",
                  items: {
                    type: "OBJECT",
                    properties: {
                      id: { type: "STRING" },
                      name: { type: "STRING" },
                      brand: { type: "STRING" },
                      price: { type: "NUMBER" },
                      marketPrice: { type: "NUMBER" },
                      description: { type: "STRING" }
                    },
                    required: ["id", "name", "brand", "price", "marketPrice", "description"]
                  }
                },
                suggestedActions: {
                  type: "ARRAY",
                  items: { type: "STRING" }
                }
              },
              required: ["reply"]
            }
          }
        };

        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
          }
        );

        if (res.ok) {
          const rawData = await res.json();
          const responseText = rawData.candidates?.[0]?.content?.parts?.[0]?.text;
          if (responseText) {
            const parsed = JSON.parse(responseText.trim());
            return NextResponse.json(parsed);
          }
        } else {
          console.warn("Gemini API call failed, falling back to mock engine. Status:", res.status);
        }
      } catch (geminiError) {
        console.error("Gemini API handler error, falling back to mock engine:", geminiError);
      }
    }

    // --- FALLBACK MOCK ENGINE ---
    const lowerMessage = lastUserMessage.toLowerCase();
    let reply = "";
    let products: typeof PRODUCTS_CATALOG = [];
    let suggestedActions = ["Tell me about mattresses", "Compare towels", "Block study noise"];

    if (lowerMessage.includes("mattress") || lowerMessage.includes("bed") || lowerMessage.includes("sleep")) {
      reply = "For your dorm cot, I highly recommend the Sleepwell Orthopedic Memory Foam Mattress. It offers excellent back support for study sessions and sleep. I also compared our cotton single bedsheet set below:";
      products = PRODUCTS_CATALOG.filter(p => p.id === "prod-ortho-mattress" || p.id === "prod-satin-sheets");
      suggestedActions = ["Add Ortho Mattress to Cart", "Show study desk lamps", "Compare storage options"];
    } else if (lowerMessage.includes("towel") || lowerMessage.includes("bath") || lowerMessage.includes("dopp") || lowerMessage.includes("wash")) {
      reply = "Keep your morning routine organized and quick with our highly absorbent microfiber towels and canvas dopp kits. HostelKart offers a significant student discount compared to standard market prices:";
      products = PRODUCTS_CATALOG.filter(p => p.id === "prod-microfiber-towel" || p.id === "prod-dopp-kit" || p.id === "prod-axe-bodywash");
      suggestedActions = ["Add Microfiber Towel to Cart", "Show laundry pods", "Show bedroom slippers"];
    } else if (lowerMessage.includes("clean") || lowerMessage.includes("vacuum") || lowerMessage.includes("pod") || lowerMessage.includes("tide") || lowerMessage.includes("laundry")) {
      reply = "Hostel room cleanliness is essential! Here are heavy-duty laundry bags, convenient Tide detergent pods, and a powerful cordless stick vacuum from Dyson with comparative prices:";
      products = PRODUCTS_CATALOG.filter(p => p.id === "prod-tide-laundry-bag" || p.id === "prod-detergent-pods" || p.id === "prod-cordless-vacuum");
      suggestedActions = ["Show room organizers", "Tell me about extension cords", "How to compare appliances"];
    } else if (lowerMessage.includes("lamp") || lowerMessage.includes("light") || lowerMessage.includes("decor") || lowerMessage.includes("desk") || lowerMessage.includes("ottoman")) {
      reply = "Create a comfortable study layout in your room with our dimmable LED desk lamp and cozy floor cushions. Perfect for late-night exam prep:";
      products = PRODUCTS_CATALOG.filter(p => p.id === "prod-led-lamp" || p.id === "prod-floor-ottoman");
      suggestedActions = ["Show notebooks", "Show headphones for study", "Compare cot sizes"];
    } else if (lowerMessage.includes("class") || lowerMessage.includes("backpack") || lowerMessage.includes("bag") || lowerMessage.includes("notebook") || lowerMessage.includes("book")) {
      reply = "Stay organized for lectures with premium ruled notebooks and ergonomic, water-resistant Wildcraft backpacks:";
      products = PRODUCTS_CATALOG.filter(p => p.id === "prod-wildcraft-backpack" || p.id === "prod-moleskine-notebooks");
      suggestedActions = ["Show portable power banks", "Show study tools", "Tell me about bike locks"];
    } else if (lowerMessage.includes("coffee") || lowerMessage.includes("kitchen") || lowerMessage.includes("bottle") || lowerMessage.includes("water") || lowerMessage.includes("dining")) {
      reply = "Fuel up your late study nights with Keurig's compact single-serve coffeemaker, and stay hydrated throughout classes with Milton's insulated steel bottle:";
      products = PRODUCTS_CATALOG.filter(p => p.id === "prod-coffee-maker" || p.id === "prod-milton-bottle");
      suggestedActions = ["Compare water bottles", "Compare kitchen devices", "Show surge extension cords"];
    } else if (lowerMessage.includes("headphone") || lowerMessage.includes("audio") || lowerMessage.includes("noise") || lowerMessage.includes("power") || lowerMessage.includes("charger") || lowerMessage.includes("phone")) {
      reply = "Block out roommate noise and concentrate fully on your work using Sony's WH-1000XM4 active noise-canceling headphones, and stay powered on the move with an Anker power bank:";
      products = PRODUCTS_CATALOG.filter(p => p.id === "prod-sony-headphones" || p.id === "prod-anker-powerbank");
      suggestedActions = ["Add Sony Headphones to Cart", "Show dimmable desk lamps", "Compare electronics"];
    } else if (lowerMessage.includes("lock") || lowerMessage.includes("bike") || lowerMessage.includes("cycle") || lowerMessage.includes("extension") || lowerMessage.includes("surge") || lowerMessage.includes("outlet")) {
      reply = "Secure your bicycle/scooter on campus with Decathlon's steel U-lock, and expand limited dorm outlets safely using Belkin's surge protector cords:";
      products = PRODUCTS_CATALOG.filter(p => p.id === "prod-ulock-bike" || p.id === "prod-belkin-extension");
      suggestedActions = ["Add extension cord to cart", "Compare locks", "Show storage hooks"];
    } else if (lowerMessage.includes("organizer") || lowerMessage.includes("storage") || lowerMessage.includes("hook") || lowerMessage.includes("closet")) {
      reply = "Maximize small hostel spaces using hanging wardrobe organizers and damage-free adhesive wall utility hooks from 3M:";
      products = PRODUCTS_CATALOG.filter(p => p.id === "prod-closet-organizer" || p.id === "prod-command-hooks");
      suggestedActions = ["Add wall hooks to cart", "Show single cots", "Show clean supplies"];
    }

    if (products.length === 0) {
      reply = `I am currently running in Offline/Demo mode because no \`GEMINI_API_KEY\` environment variable is configured.
      
To enable a full ChatGPT-like model that can answer any general question, solve problems, or help with writing and coding, please obtain a free Gemini API key from Google AI Studio and add it to your \`.env.local\` file:
\`\`\`
GEMINI_API_KEY=your_api_key_here
\`\`\`
*(In this offline fallback mode, you can test product-related queries by asking about 'mattresses', 'headphones', 'towels', 'backpacks', or 'desk lamps').*`;
    }

    return NextResponse.json({
      reply,
      products: products.map(p => ({
        id: p.id,
        name: p.name,
        brand: p.brand,
        price: p.price,
        marketPrice: p.marketPrice,
        description: p.description
      })),
      suggestedActions,
      offline: !apiKey
    });

  } catch (error: any) {
    console.error("Critical API route error:", error);
    return NextResponse.json({
      reply: "Oops, I encountered a server issue while processing that request. Please try again in a moment.",
      products: [],
      suggestedActions: ["Tell me about mattresses", "Compare towels", "Show headphones"]
    }, { status: 500 });
  }
}
