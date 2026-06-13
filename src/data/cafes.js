// Rich mock data for FolksFood budget cafes and hangout spots near college hubs.

export const SAMPLE_CAFES = [
  {
    id: "cafe-1",
    name: "The Chai Tapri & Hangout",
    category: "Tea Stall",
    avgBudget: 60, // ₹60
    rating: 4.8,
    reviewsCount: 342,
    address: "Opposite Main University Gate, Sector 4",
    status: "Open",
    openingHours: "07:00 AM - 11:00 PM",
    phone: "+91 98765 43210",
    description: "The ultimate student hub for ginger chai, bun-maska, and endless gossips. Super light on the pocket!",
    images: [
      "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&q=80&w=800"
    ],
    menus: [
      "https://images.unsplash.com/photo-1530745342582-0795f23ec976?auto=format&fit=crop&q=80&w=600"
    ],
    amenities: ["Outdoor Seating", "Charging Points", "Student Discount", "Board Games"],
    coordsOffset: { lat: 0.002, lng: -0.003 }, // Offset from center/user location
    reviews: [
      {
        id: "r1",
        userName: "Aarav Sharma",
        userCollege: "IIT Delhi",
        userAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Aarav",
        rating: 5,
        comment: "Best ginger tea in the area! The bun maska is always fresh. Extremely cheap and friendly staff.",
        date: "2 hours ago",
        likes: 18
      },
      {
        id: "r2",
        userName: "Sneha Patel",
        userCollege: "NIFT",
        userAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sneha",
        rating: 4.5,
        comment: "Perfect place to hang out with friends after lectures. Gets crowded in the evening, but the vibes are immaculate.",
        date: "Yesterday",
        likes: 12
      }
    ]
  },
  {
    id: "cafe-2",
    name: "Cafe Brew House",
    category: "Cafe",
    avgBudget: 180, // ₹180
    rating: 4.4,
    reviewsCount: 184,
    address: "2nd Cross, Engineering College Road",
    status: "Open",
    openingHours: "09:00 AM - 10:00 PM",
    phone: "+91 99887 76655",
    description: "Cozy air-conditioned cafe with high-speed WiFi and delicious cold coffees. Perfect for study sessions and project collaborations.",
    images: [
      "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&q=80&w=800"
    ],
    menus: [
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=600"
    ],
    amenities: ["Free Wi-Fi", "Charging Points", "AC", "Board Games", "Indoor Seating"],
    coordsOffset: { lat: -0.004, lng: 0.005 },
    reviews: [
      {
        id: "r3",
        userName: "Vikram Sen",
        userCollege: "RVCE Bangalore",
        userAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Vikram",
        rating: 4,
        comment: "Great wifi speed. I sat here for 4 hours working on my project. The cold coffee is top tier.",
        date: "3 days ago",
        likes: 7
      }
    ]
  },
  {
    id: "cafe-3",
    name: "Hungry Student Diner",
    category: "Restaurant",
    avgBudget: 150, // ₹150
    rating: 4.2,
    reviewsCount: 215,
    address: "Galli No. 3, Near Commerce Hostel",
    status: "Open",
    openingHours: "11:00 AM - 10:30 PM",
    phone: "+91 88776 65544",
    description: "Affordable North and South Indian thalis. Huge portions that will fill your stomach without emptying your wallet.",
    images: [
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&q=80&w=800"
    ],
    menus: [
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&q=80&w=600"
    ],
    amenities: ["Indoor Seating", "Student Discount", "AC"],
    coordsOffset: { lat: 0.006, lng: 0.008 },
    reviews: [
      {
        id: "r4",
        userName: "Rahul Verma",
        userCollege: "PES University",
        userAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Rahul",
        rating: 5,
        comment: "Unlimited rice with the ₹120 Thali. You can't ask for a better deal. Highly recommended for hostellers!",
        date: "1 week ago",
        likes: 22
      }
    ]
  },
  {
    id: "cafe-4",
    name: "Bite & Buzz Burger Bar",
    category: "Fast Food",
    avgBudget: 120, // ₹120
    rating: 4.5,
    reviewsCount: 167,
    address: "Beside Metro Station Exit B, Market Square",
    status: "Open",
    openingHours: "10:00 AM - 11:30 PM",
    phone: "+91 77665 54433",
    description: "Juicy burgers, crispy french fries, and thick shakes. Quick service and awesome college discounts available.",
    images: [
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&q=80&w=800"
    ],
    menus: [
      "https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?auto=format&fit=crop&q=80&w=600"
    ],
    amenities: ["Indoor Seating", "Student Discount", "Music", "AC"],
    coordsOffset: { lat: -0.008, lng: -0.006 },
    reviews: [
      {
        id: "r5",
        userName: "Priya Nair",
        userCollege: "St. Josephs",
        userAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Priya",
        rating: 4,
        comment: "Veg cheese burger is incredibly filling. Tastes amazing for the price. Love the pop music they play here.",
        date: "4 days ago",
        likes: 4
      }
    ]
  },
  {
    id: "cafe-5",
    name: "Golden Crust Bakery",
    category: "Bakery",
    avgBudget: 90, // ₹90
    rating: 4.1,
    reviewsCount: 98,
    address: "Shop 12, Shopping Complex, Phase 1",
    status: "Open",
    openingHours: "08:00 AM - 09:30 PM",
    phone: "+91 66554 43322",
    description: "Smell of fresh bread, patties, pastries, and custom-made birthday cakes. Standard meeting spot for project discussions.",
    images: [
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&q=80&w=800"
    ],
    menus: [
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=600"
    ],
    amenities: ["Outdoor Seating", "Takeaway"],
    coordsOffset: { lat: 0.009, lng: -0.001 },
    reviews: [
      {
        id: "r6",
        userName: "Dev Bajaj",
        userCollege: "SRM University",
        userAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Dev",
        rating: 4,
        comment: "Their paneer puff is a lifesaver when you run late for class. Just grab and go!",
        date: "5 days ago",
        likes: 6
      }
    ]
  },
  {
    id: "cafe-6",
    name: "The Rock Garden Hangout",
    category: "Hangout Spot",
    avgBudget: 220, // ₹220
    rating: 4.6,
    reviewsCount: 289,
    address: "Hilltop Avenue, Near Sports Complex",
    status: "Open",
    openingHours: "11:00 AM - 11:00 PM",
    phone: "+91 55443 32211",
    description: "An open-air garden cafe with stunning rooftop views, mocktails, and live acoustic music. Best place to celebrate after exams.",
    images: [
      "https://images.unsplash.com/photo-1533777857889-4be7c70b33f7?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1464979681340-bdd28a61699e?auto=format&fit=crop&q=80&w=800"
    ],
    menus: [
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&q=80&w=600"
    ],
    amenities: ["Rooftop", "Outdoor Seating", "Live Music", "Board Games", "Charging Points"],
    coordsOffset: { lat: -0.003, lng: -0.009 },
    reviews: [
      {
        id: "r7",
        userName: "Meera Sen",
        userCollege: "Christ University",
        userAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Meera",
        rating: 5,
        comment: "Hands down the most beautiful rooftop cafe near college. The peri-peri fries and cold drinks are awesome.",
        date: "2 weeks ago",
        likes: 15
      }
    ]
  },
  {
    id: "cafe-7",
    name: "Maggi & Momo Point",
    category: "Tea Stall",
    avgBudget: 80, // ₹80
    rating: 4.3,
    reviewsCount: 142,
    address: "Gate 2 Corner, Back Alley",
    status: "Open",
    openingHours: "08:30 AM - 10:00 PM",
    phone: "+91 99001 12233",
    description: "Famous for 20+ varieties of Maggi, steam/fried momos, and hot coffees. Fast, hot, and cheap!",
    images: [
      "https://images.unsplash.com/photo-1626804475315-950c9e62319c?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&q=80&w=800"
    ],
    menus: [
      "https://images.unsplash.com/photo-1543339308-43e59d6b73a6?auto=format&fit=crop&q=80&w=600"
    ],
    amenities: ["Outdoor Seating", "Student Discount", "Takeaway"],
    coordsOffset: { lat: 0.005, lng: -0.007 },
    reviews: [
      {
        id: "r8",
        userName: "Rohan Das",
        userCollege: "Manipal IT",
        userAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Rohan",
        rating: 4.5,
        comment: "Cheese schezwan double maggi is love. They make it so spicy and yummy! Pocket friendly indeed.",
        date: "6 days ago",
        likes: 9
      }
    ]
  },
  {
    id: "cafe-8",
    name: "The Pizzeria Lounge",
    category: "Restaurant",
    avgBudget: 320, // ₹320
    rating: 4.5,
    reviewsCount: 210,
    address: "3rd Floor, Galleria Mall Complex",
    status: "Open",
    openingHours: "11:00 AM - 11:00 PM",
    phone: "+91 98888 77777",
    description: "Fresh hand-tossed woodfired pizzas, garlic bread, and delicious mocktails. Perfect for student birthday parties.",
    images: [
      "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?auto=format&fit=crop&q=80&w=800"
    ],
    menus: [
      "https://images.unsplash.com/photo-1590947132387-155cc02f3212?auto=format&fit=crop&q=80&w=600"
    ],
    amenities: ["Indoor Seating", "AC", "Student Discount", "Rooftop"],
    coordsOffset: { lat: 0.007, lng: 0.003 },
    reviews: [
      {
        id: "r9",
        userName: "Tanya Kapoor",
        userCollege: "BITS Pilani",
        userAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Tanya",
        rating: 5,
        comment: "Love their cheese burst pizza. If you show your student ID, you get 15% off, which makes it super cheap!",
        date: "3 days ago",
        likes: 14
      }
    ]
  }
];

// Helper to calculate distance in km/meters between coordinates using Haversine formula
export function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Radius of the earth in km
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c; // Distance in km
  return d;
}

function deg2rad(deg) {
  return deg * (Math.PI / 180);
}

// Format distance nicely
export function formatDistance(km) {
  if (km < 1) {
    return `${Math.round(km * 1000)}m`;
  }
  return `${km.toFixed(1)} km`;
}

// Generate coordinate around center
export function getCoords(center, offset) {
  return {
    lat: center.lat + offset.lat,
    lng: center.lng + offset.lng,
  };
}
