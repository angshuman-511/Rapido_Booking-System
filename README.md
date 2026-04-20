# Rapido_Booking-System

Role-based Rapido booking app built with React + Vite.

## Access model

- Guest and normal user: Can view public booking interface and create ride bookings.
- Admin only: Can access backend dashboard (Users, Drivers, Rides, Reports, SQL view).

## Default login credentials

- Admin login:
	- Email: admin@rapido.local
	- Password: admin123
- User login sample:
	- Email: rahul@gmail.com
	- Password: 12345

## Local database

- The app stores data in browser localStorage under key `rapido-db-v2`.
- Stored entities:
	- Users
	- Drivers
	- Rides
	- Payments

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```
