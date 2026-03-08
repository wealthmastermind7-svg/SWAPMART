# Uniforms and Books Swap Marketplace

A full-featured mobile marketplace app for swapping school uniforms and books.

## App Overview

**Name:** SwapMart (Uniforms and Books Swap Marketplace)
**Bundle ID:** com.atlas.uniformsandbooksswapmarketplacev2d0
**Platform:** iOS + Android (Expo Go compatible)

## Tech Stack

- **Frontend:** React Native + Expo SDK 54 (TypeScript) with Expo Router
- **Backend:** Express.js (port 5000)
- **State:** AsyncStorage + React Context
- **Font:** Plus Jakarta Sans
- **Icons:** @expo/vector-icons (Ionicons, MaterialCommunityIcons)

## Brand Design

- **Primary:** #4A7C7A (teal)
- **Background:** #F5F5F0 (warm off-white)
- **Surface:** #EFECE5 (cream)
- **Font:** Plus Jakarta Sans (400, 500, 600, 700)

## App Structure

### Onboarding (app/onboarding.tsx)
10-step onboarding flow:
1. Smart Swaps Await
2. Save More, Waste Less
3. What's on Your Wishlist?
4. What Do You Have to Share?
5. Swaps Near You (location)
6. Effortless Discovery
7. List an Item in Seconds
8. Join Our Thriving Community
9. Never Miss a Swap (notifications)
10. What Should We Call You? + Ready to Start Swapping!

### Main Tabs (app/(tabs)/)
- **Discover** - Search bar, category chips, cascading featured card hero, item grid
- **Exchange** - Active swaps (pending/confirmed) + swap history
- **Vault** - My Listings / My Wishlist segmented toggle

### Context (contexts/AppContext.tsx)
- Onboarding state, user preferences, listings, swaps, wishlist
- All persisted in AsyncStorage

## Key Commands

- Start Backend: `npm run server:dev`
- Start Frontend: `npm run expo:dev`
