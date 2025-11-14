// data.js (Final Unique Features Update)

const allFlats = [
    {
      id: 1,
      name: "1BHK Sea View, Marine Drive",
      city: "Mumbai",
      price: 25000,
      type: "Rent",
      owner: "R. Sharma (Verified)",
      bhk: 1,
      furnished: "Furnished",
      img: "https://images.pexels.com/photos/276724/pexels-photo-276724.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1",
      images: [
        "https://images.pexels.com/photos/276724/pexels-photo-276724.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1",
        "https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1",
        "https://images.pexels.com/photos/271816/pexels-photo-271816.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1"
      ],
      amenities: ["Lift", "Security", "Parking", "Gym"],
      details: "No Broker directly from owner. Beautiful sea view apartment located at Marine Drive, close to all amenities.",
      
      // --- UNIQUE FEATURES DATA ---
      ownerResponseRate: "95% (Avg. 2 hours)",
      maintenanceFee: 3500, // For Rent
      neighborhoodScore: {
        safetyRating: 9.2,
        commuteTime: "15 mins to Churchgate (Train)",
        greeneryIndex: "Low",
        walkabilityScore: 8.8
      }
    },
    {
      id: 2,
      name: "3BHK Luxury Villa, Juhu",
      city: "Mumbai",
      price: 90000000,
      type: "Buy",
      owner: "A. Khan (Verified)",
      bhk: 3,
      furnished: "Fully-Furnished",
      img: "https://images.pexels.com/photos/106399/pexels-photo-106399.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1",
      images: [
        "https://images.pexels.com/photos/106399/pexels-photo-106399.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1",
        "https://images.pexels.com/photos/323780/pexels-photo-323780.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1",
        "https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1"
      ],
      amenities: ["Swimming Pool", "Gym", "Private Garden", "Security"],
      details: "Near to Juhu Beach, this luxury villa offers stunning views and top-notch amenities for a comfortable living experience.",
      
      // --- UNIQUE FEATURES DATA ---
      ownerResponseRate: "60% (Avg. 1 day)",
      maintenanceFee: 15000, // For Buy (Monthly maintenance)
      neighborhoodScore: {
        safetyRating: 8.5,
        commuteTime: "30 mins to Andheri (Car)",
        greeneryIndex: "High",
        walkabilityScore: 6.5
      }
    },
    {
      id: 3,
      name: "2BHK Modern Apt, Saket",
      city: "Delhi",
      price: 22000,
      type: "Rent",
      owner: "V. Gupta (Verified)",
      bhk: 2,
      furnished: "Semi-Furnished",
      img: "https://images.pexels.com/photos/164558/pexels-photo-164558.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1",
      images: [
        "https://images.pexels.com/photos/164558/pexels-photo-164558.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1",
        "https://images.pexels.com/photos/2089698/pexels-photo-2089698.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1"
      ],
      amenities: ["Metro Connectivity", "Parking", "Power Backup"],
      details: "Near to Saket Metro Station, this modern apartment offers a comfortable living space with easy access to shopping and dining options.",
      
      // --- UNIQUE FEATURES DATA ---
      ownerResponseRate: "99% (Avg. 1 hour)",
      maintenanceFee: 2000, // For Rent
      neighborhoodScore: {
        safetyRating: 7.8,
        commuteTime: "5 mins walk to Saket Metro",
        greeneryIndex: "Medium",
        walkabilityScore: 9.5
      }
    },
    {
      id: 4,
      name: "Studio Apartment, Koramangala",
      city: "Bangalore",
      price: 18000,
      type: "Rent",
      owner: "S. Reddy (Verified)",
      bhk: 1,
      furnished: "Furnished",
      img: "https://images.pexels.com/photos/2102587/pexels-photo-2102587.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1",
      images: [
        "https://images.pexels.com/photos/2102587/pexels-photo-2102587.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1"
      ],
      amenities: ["Wifi", "Security", "Co-working Space"],
      details: "स्टूडेंट्स या सिंगल प्रोफेशनल्स के लिए बिल्कुल सही। डायरेक्ट ओनर, नो ब्रोकर।",
      
      // --- UNIQUE FEATURES DATA ---
      ownerResponseRate: "85% (Avg. 3 hours)",
      maintenanceFee: 1500, // For Rent
      neighborhoodScore: {
        safetyRating: 8.0,
        commuteTime: "20 mins to Electronic City (Bus)",
        greeneryIndex: "Medium",
        walkabilityScore: 7.0
      }
    }
];