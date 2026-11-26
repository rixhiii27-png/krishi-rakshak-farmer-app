package com.krishirakshak.app.data.repository

import com.krishirakshak.app.data.models.MandiListing

class MarketRepository {
    fun getMandiListings(): List<MandiListing> {
        return listOf(
            MandiListing("m1", "Wheat (Sharbati)", "₹2,450 / Quintal", "Mandya Mandi", "4.2 km", "Ramesh Gowda"),
            MandiListing("m2", "Paddy (Basmati 1121)", "₹3,820 / Quintal", "Mysore Market", "12.5 km", "Suresh Kumar"),
            MandiListing("m3", "Tur Dal (Red Gram)", "₹7,650 / Quintal", "Gulbarga APMC", "28.0 km", "Karnataka Agri Co"),
            MandiListing("m4", "Tomato (Hybrid)", "₹1,800 / Quintal", "Kolar Market", "18.1 km", "Venkatesh Farmers"),
            MandiListing("m5", "Cotton (Bt Cotton)", "₹6,900 / Quintal", "Raichur Cotton Yard", "42.0 km", "Raichur Cotton Trade")
        )
    }
}
