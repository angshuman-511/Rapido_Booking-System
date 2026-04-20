import { useEffect, useMemo, useState } from 'react';
import './index.css';

const DB_KEY = 'rapido-db-v2';

const defaultDatabase = {
  users: [
    {
      user_id: 1,
      name: 'Rahul',
      phone: '9876543210',
      email: 'rahul@gmail.com',
      password: '12345',
      role: 'user'
    },
    {
      user_id: 999,
      name: 'System Admin',
      phone: '9000000000',
      email: 'admin@rapido.local',
      password: 'admin123',
      role: 'admin'
    }
  ],
  drivers: [
    { driver_id: 1, name: 'Amit', phone: '9876543211', vehicle_no: 'GJ05AB1234', rating: 4.8, status: 'Available' },
    { driver_id: 2, name: 'Ravi', phone: '9876543209', vehicle_no: 'GJ01XY9981', rating: 4.6, status: 'Available' }
  ],
  rides: [
    {
      ride_id: 1,
      user_id: 1,
      driver_id: 1,
      pickup_location: 'Railway Station',
      drop_location: 'Airport',
      fare: 150,
      ride_status: 'Completed',
      ride_time: '2026-03-10 12:17:18'
    }
  ],
  payments: [
    {
      payment_id: 1,
      ride_id: 1,
      amount: 150,
      payment_method: 'UPI',
      payment_status: 'Success',
      payment_time: '2026-03-10 12:18:46'
    }
  ]
};

const queryOptions = [
  { value: '', label: 'Select Query' },
  { value: 'totalUsers', label: '21. Total Number of Users' },
  { value: 'totalDrivers', label: '22. Total Drivers' },
  { value: 'totalRevenue', label: '23. Total Revenue' },
  { value: 'avgRating', label: '24. Average Driver Rating' },
  { value: 'completedRides', label: '14. View Completed Rides' },
  { value: 'userHistory', label: '51. User Ride History' },
  { value: 'topDrivers', label: '47. Top 3 Drivers' }
];

const formatDateTime = () => new Date().toISOString().slice(0, 19).replace('T', ' ');

function getInitialDatabase() {
  const raw = localStorage.getItem(DB_KEY);
  if (!raw) return defaultDatabase;

  try {
    const parsed = JSON.parse(raw);
    return {
      users: parsed.users || defaultDatabase.users,
      drivers: parsed.drivers || defaultDatabase.drivers,
      rides: parsed.rides || defaultDatabase.rides,
      payments: parsed.payments || defaultDatabase.payments
    };
  } catch {
    return defaultDatabase;
  }
}

function calculateFare(pickup, drop, vehicleType) {
  const baseDistance = Math.max(Math.abs((pickup || '').length - (drop || '').length), 4);
  const multiplier = vehicleType === 'Auto' ? 11 : 8;
  const minimumFare = vehicleType === 'Auto' ? 45 : 35;
  return Math.max(baseDistance * multiplier, minimumFare);
}

function App() {
  const [db, setDb] = useState(getInitialDatabase);
  const [currentUser, setCurrentUser] = useState(null);
  const [adminSection, setAdminSection] = useState('home');
  const [selectedQuery, setSelectedQuery] = useState('');
  const [queryResult, setQueryResult] = useState([]);
  const [sqlShown, setSqlShown] = useState('');
  const [authForm, setAuthForm] = useState({ email: '', password: '' });
  const [authError, setAuthError] = useState('');
  const [publicMessage, setPublicMessage] = useState('');

  const [newUserForm, setNewUserForm] = useState({
    name: '',
    phone: '',
    email: '',
    password: '',
    role: 'user'
  });

  const [newDriverForm, setNewDriverForm] = useState({
    name: '',
    phone: '',
    vehicle_no: '',
    rating: '4.5'
  });

  const [publicBookingForm, setPublicBookingForm] = useState({
    name: '',
    phone: '',
    pickup: '',
    drop: '',
    vehicleType: 'Bike',
    paymentMethod: 'UPI'
  });

  const { users, drivers, rides, payments } = db;

  useEffect(() => {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  }, [db]);

  const availableDrivers = useMemo(
    () => drivers.filter((driver) => driver.status === 'Available'),
    [drivers]
  );

  const estimatedFare = useMemo(
    () => calculateFare(publicBookingForm.pickup, publicBookingForm.drop, publicBookingForm.vehicleType),
    [publicBookingForm.pickup, publicBookingForm.drop, publicBookingForm.vehicleType]
  );

  const nextId = (collection, key) => {
    const maxId = collection.reduce((max, item) => Math.max(max, item[key]), 0);
    return maxId + 1;
  };

  const handleLogin = (event) => {
    event.preventDefault();
    const found = users.find(
      (user) => user.email === authForm.email.trim() && user.password === authForm.password
    );

    if (!found) {
      setAuthError('Invalid credentials. Try admin@rapido.local / admin123 for admin view.');
      return;
    }

    setCurrentUser(found);
    setAuthError('');
    setAuthForm({ email: '', password: '' });
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setAdminSection('home');
  };

  const saveDb = (updater) => {
    setDb((prev) => (typeof updater === 'function' ? updater(prev) : updater));
  };

  const addUser = (event) => {
    event.preventDefault();
    if (!newUserForm.name || !newUserForm.phone || !newUserForm.email || !newUserForm.password) return;

    const newUser = {
      user_id: nextId(users, 'user_id'),
      name: newUserForm.name.trim(),
      phone: newUserForm.phone.trim(),
      email: newUserForm.email.trim(),
      password: newUserForm.password,
      role: newUserForm.role
    };

    saveDb((prev) => ({ ...prev, users: [...prev.users, newUser] }));
    const sql = `INSERT INTO Users(name,phone,email,password,role) VALUES('${newUser.name}','${newUser.phone}','${newUser.email}','${newUser.password}','${newUser.role}');`;
    setSqlShown(sql);
    setNewUserForm({ name: '', phone: '', email: '', password: '', role: 'user' });
  };

  const addDriver = (event) => {
    event.preventDefault();
    if (!newDriverForm.name || !newDriverForm.phone || !newDriverForm.vehicle_no) return;

    const newDriver = {
      driver_id: nextId(drivers, 'driver_id'),
      name: newDriverForm.name.trim(),
      phone: newDriverForm.phone.trim(),
      vehicle_no: newDriverForm.vehicle_no.trim(),
      rating: Number(newDriverForm.rating) || 4.5,
      status: 'Available'
    };

    saveDb((prev) => ({ ...prev, drivers: [...prev.drivers, newDriver] }));
    const sql = `INSERT INTO Drivers(name,phone,vehicle_no,rating,status) VALUES('${newDriver.name}','${newDriver.phone}','${newDriver.vehicle_no}',${newDriver.rating},'Available');`;
    setSqlShown(sql);
    setNewDriverForm({ name: '', phone: '', vehicle_no: '', rating: '4.5' });
  };

  const submitPublicBooking = (event) => {
    event.preventDefault();
    const { pickup, drop, name, phone, paymentMethod } = publicBookingForm;

    if (!pickup || !drop || !phone) {
      setPublicMessage('Please enter pickup, drop, and phone to continue.');
      return;
    }

    if (!availableDrivers.length) {
      setPublicMessage('No drivers are available right now. Please try after a few minutes.');
      return;
    }

    const assignedDriver = availableDrivers[0];

    saveDb((prev) => {
      let bookingUser = currentUser && currentUser.role === 'user' ? currentUser : null;

      if (!bookingUser) {
        bookingUser = prev.users.find((user) => user.phone === phone.trim() && user.role === 'user') || null;
      }

      const newUsers = [...prev.users];

      if (!bookingUser) {
        bookingUser = {
          user_id: nextId(prev.users, 'user_id'),
          name: name.trim() || 'Guest User',
          phone: phone.trim(),
          email: `guest${Date.now()}@rapido.local`,
          password: 'guest',
          role: 'user'
        };
        newUsers.push(bookingUser);
      }

      const fare = calculateFare(pickup, drop, publicBookingForm.vehicleType);
      const rideId = nextId(prev.rides, 'ride_id');
      const paymentId = nextId(prev.payments, 'payment_id');

      const newRide = {
        ride_id: rideId,
        user_id: bookingUser.user_id,
        driver_id: assignedDriver.driver_id,
        pickup_location: pickup.trim(),
        drop_location: drop.trim(),
        fare,
        ride_status: 'Completed',
        ride_time: formatDateTime()
      };

      const newPayment = {
        payment_id: paymentId,
        ride_id: rideId,
        amount: fare,
        payment_method: paymentMethod,
        payment_status: 'Success',
        payment_time: formatDateTime()
      };

      const updatedDrivers = prev.drivers.map((driver) =>
        driver.driver_id === assignedDriver.driver_id ? { ...driver, status: 'Available' } : driver
      );

      const sqlRide = `INSERT INTO Rides(user_id,driver_id,pickup_location,drop_location,fare,ride_status,ride_time) VALUES(${bookingUser.user_id},${assignedDriver.driver_id},'${pickup}','${drop}',${fare},'Completed',NOW());`;
      const sqlPayment = `INSERT INTO Payments(ride_id,amount,payment_method,payment_status,payment_time) VALUES(${rideId},${fare},'${paymentMethod}','Success',NOW());`;
      setSqlShown(`${sqlRide}\n${sqlPayment}`);

      setPublicMessage(
        `Ride booked successfully. Driver ${assignedDriver.name} will pick you up. Estimated fare: INR ${fare}.`
      );

      return {
        ...prev,
        users: newUsers,
        drivers: updatedDrivers,
        rides: [...prev.rides, newRide],
        payments: [...prev.payments, newPayment]
      };
    });

    setPublicBookingForm((prev) => ({ ...prev, pickup: '', drop: '' }));
  };

  const runQuery = (queryName) => {
    setSelectedQuery(queryName);
    let sql = '';
    let rows = [];

    switch (queryName) {
      case 'totalUsers':
        sql = 'SELECT COUNT(*) AS total_users FROM Users;';
        rows = [`Total Users: ${users.filter((user) => user.role === 'user').length}`];
        break;
      case 'totalDrivers':
        sql = 'SELECT COUNT(*) AS total_drivers FROM Drivers;';
        rows = [`Total Drivers: ${drivers.length}`];
        break;
      case 'totalRevenue':
        sql = 'SELECT SUM(amount) AS total_revenue FROM Payments;';
        rows = [`Total Revenue: INR ${payments.reduce((sum, payment) => sum + payment.amount, 0)}`];
        break;
      case 'avgRating':
        sql = 'SELECT AVG(rating) AS average_rating FROM Drivers;';
        rows = [
          `Average Driver Rating: ${
            drivers.length
              ? (drivers.reduce((sum, driver) => sum + driver.rating, 0) / drivers.length).toFixed(2)
              : '0.00'
          }`
        ];
        break;
      case 'completedRides':
        sql = "SELECT * FROM Rides WHERE ride_status = 'Completed';";
        rows = rides
          .filter((ride) => ride.ride_status === 'Completed')
          .map((ride) => `Ride #${ride.ride_id}: ${ride.pickup_location} to ${ride.drop_location}`);
        break;
      case 'userHistory':
        sql = 'SELECT U.name, COUNT(R.ride_id) FROM Users U LEFT JOIN Rides R ON U.user_id = R.user_id GROUP BY U.name;';
        rows = users
          .filter((user) => user.role === 'user')
          .map((user) => {
            const totalRides = rides.filter((ride) => ride.user_id === user.user_id).length;
            return `${user.name}: ${totalRides} rides`;
          });
        break;
      case 'topDrivers':
        sql = 'SELECT * FROM Drivers ORDER BY rating DESC LIMIT 3;';
        rows = [...drivers]
          .sort((first, second) => second.rating - first.rating)
          .slice(0, 3)
          .map((driver) => `${driver.name} - ${driver.rating} (${driver.status})`);
        break;
      default:
        rows = [];
    }

    setSqlShown(sql);
    setQueryResult(rows);
  };

  const isAdmin = currentUser?.role === 'admin';
  const isUser = currentUser?.role === 'user';

  return (
    <div className="site-shell">
      <header className="topbar">
        <div>
          <h1>Rapido Booking System</h1>
          <p>
            {isAdmin
              ? 'Admin access enabled. Backend database controls are visible.'
              : 'Public app mode. Login as admin to access backend controls.'}
          </p>
        </div>
        <div className="auth-controls">
          {currentUser ? (
            <>
              <span className="status-chip">
                Signed in: {currentUser.name} ({currentUser.role})
              </span>
              <button className="secondary" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <form className="login-inline" onSubmit={handleLogin}>
              <input
                type="email"
                placeholder="Email"
                value={authForm.email}
                onChange={(event) => setAuthForm((prev) => ({ ...prev, email: event.target.value }))}
                required
              />
              <input
                type="password"
                placeholder="Password"
                value={authForm.password}
                onChange={(event) => setAuthForm((prev) => ({ ...prev, password: event.target.value }))}
                required
              />
              <button type="submit">Login</button>
            </form>
          )}
        </div>
      </header>

      {authError && <p className="error-text">{authError}</p>}

      {!isAdmin && (
        <main className="public-layout">
          <section className="hero-card">
            <h2>Book Bike, Auto, or Parcel in seconds</h2>
            <p>
              This is the user-facing interface like Rapido. Guests and normal users can book rides. Backend
              database panels stay hidden unless admin logs in.
            </p>
            <div className="hero-meta">
              <span>{availableDrivers.length} drivers available</span>
              <span>{rides.length} rides completed</span>
              <span>{payments.length} successful payments</span>
            </div>
          </section>

          <section className="public-booking">
            <h3>Quick Booking</h3>
            <form className="grid-form" onSubmit={submitPublicBooking}>
              <input
                type="text"
                placeholder="Your name"
                value={isUser ? currentUser.name : publicBookingForm.name}
                disabled={isUser}
                onChange={(event) => setPublicBookingForm((prev) => ({ ...prev, name: event.target.value }))}
              />
              <input
                type="text"
                placeholder="Phone"
                value={isUser ? currentUser.phone : publicBookingForm.phone}
                disabled={isUser}
                onChange={(event) => setPublicBookingForm((prev) => ({ ...prev, phone: event.target.value }))}
                required={!isUser}
              />
              <input
                type="text"
                placeholder="Pickup location"
                value={publicBookingForm.pickup}
                onChange={(event) => setPublicBookingForm((prev) => ({ ...prev, pickup: event.target.value }))}
                required
              />
              <input
                type="text"
                placeholder="Drop location"
                value={publicBookingForm.drop}
                onChange={(event) => setPublicBookingForm((prev) => ({ ...prev, drop: event.target.value }))}
                required
              />
              <select
                value={publicBookingForm.vehicleType}
                onChange={(event) =>
                  setPublicBookingForm((prev) => ({ ...prev, vehicleType: event.target.value }))
                }
              >
                <option value="Bike">Bike</option>
                <option value="Auto">Auto</option>
              </select>
              <select
                value={publicBookingForm.paymentMethod}
                onChange={(event) =>
                  setPublicBookingForm((prev) => ({ ...prev, paymentMethod: event.target.value }))
                }
              >
                <option value="UPI">UPI</option>
                <option value="Cash">Cash</option>
                <option value="Card">Card</option>
              </select>

              <div className="fare-box">Estimated Fare: INR {estimatedFare}</div>
              <button type="submit">Book Ride</button>
            </form>

            {publicMessage && <p className="ok-text">{publicMessage}</p>}
          </section>
        </main>
      )}

      {isAdmin && (
        <main className="admin-layout">
          <nav className="admin-nav">
            <button onClick={() => setAdminSection('home')}>Home</button>
            <button onClick={() => setAdminSection('users')}>Users</button>
            <button onClick={() => setAdminSection('drivers')}>Drivers</button>
            <button onClick={() => setAdminSection('rides')}>Rides</button>
            <button onClick={() => setAdminSection('reports')}>Reports</button>
          </nav>

          {adminSection === 'home' && (
            <section className="panel">
              <h2>Admin Backend Panel</h2>
              <p>Only admin can see and manage this database dashboard.</p>
              <div className="stats-row">
                <article>
                  <h4>Total Users</h4>
                  <p>{users.filter((user) => user.role === 'user').length}</p>
                </article>
                <article>
                  <h4>Total Drivers</h4>
                  <p>{drivers.length}</p>
                </article>
                <article>
                  <h4>Total Revenue</h4>
                  <p>INR {payments.reduce((sum, payment) => sum + payment.amount, 0)}</p>
                </article>
              </div>
            </section>
          )}

          {adminSection === 'users' && (
            <section className="panel">
              <h2>Users</h2>
              <form className="grid-form compact" onSubmit={addUser}>
                <input
                  type="text"
                  placeholder="Name"
                  value={newUserForm.name}
                  onChange={(event) => setNewUserForm((prev) => ({ ...prev, name: event.target.value }))}
                  required
                />
                <input
                  type="text"
                  placeholder="Phone"
                  value={newUserForm.phone}
                  onChange={(event) => setNewUserForm((prev) => ({ ...prev, phone: event.target.value }))}
                  required
                />
                <input
                  type="email"
                  placeholder="Email"
                  value={newUserForm.email}
                  onChange={(event) => setNewUserForm((prev) => ({ ...prev, email: event.target.value }))}
                  required
                />
                <input
                  type="password"
                  placeholder="Password"
                  value={newUserForm.password}
                  onChange={(event) => setNewUserForm((prev) => ({ ...prev, password: event.target.value }))}
                  required
                />
                <select
                  value={newUserForm.role}
                  onChange={(event) => setNewUserForm((prev) => ({ ...prev, role: event.target.value }))}
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
                <button type="submit">Add User</button>
              </form>

              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Phone</th>
                    <th>Email</th>
                    <th>Role</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.user_id}>
                      <td>{user.user_id}</td>
                      <td>{user.name}</td>
                      <td>{user.phone}</td>
                      <td>{user.email}</td>
                      <td>{user.role}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}

          {adminSection === 'drivers' && (
            <section className="panel">
              <h2>Drivers</h2>
              <form className="grid-form compact" onSubmit={addDriver}>
                <input
                  type="text"
                  placeholder="Name"
                  value={newDriverForm.name}
                  onChange={(event) => setNewDriverForm((prev) => ({ ...prev, name: event.target.value }))}
                  required
                />
                <input
                  type="text"
                  placeholder="Phone"
                  value={newDriverForm.phone}
                  onChange={(event) => setNewDriverForm((prev) => ({ ...prev, phone: event.target.value }))}
                  required
                />
                <input
                  type="text"
                  placeholder="Vehicle Number"
                  value={newDriverForm.vehicle_no}
                  onChange={(event) =>
                    setNewDriverForm((prev) => ({ ...prev, vehicle_no: event.target.value }))
                  }
                  required
                />
                <input
                  type="number"
                  step="0.1"
                  min="1"
                  max="5"
                  placeholder="Rating"
                  value={newDriverForm.rating}
                  onChange={(event) => setNewDriverForm((prev) => ({ ...prev, rating: event.target.value }))}
                  required
                />
                <button type="submit">Add Driver</button>
              </form>

              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Vehicle</th>
                    <th>Rating</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {drivers.map((driver) => (
                    <tr key={driver.driver_id}>
                      <td>{driver.driver_id}</td>
                      <td>{driver.name}</td>
                      <td>{driver.vehicle_no}</td>
                      <td>{driver.rating}</td>
                      <td>{driver.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}

          {adminSection === 'rides' && (
            <section className="panel">
              <h2>Rides</h2>
              <table>
                <thead>
                  <tr>
                    <th>Ride ID</th>
                    <th>User ID</th>
                    <th>Driver ID</th>
                    <th>Pickup</th>
                    <th>Drop</th>
                    <th>Fare</th>
                    <th>Status</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {rides.map((ride) => (
                    <tr key={ride.ride_id}>
                      <td>{ride.ride_id}</td>
                      <td>{ride.user_id}</td>
                      <td>{ride.driver_id}</td>
                      <td>{ride.pickup_location}</td>
                      <td>{ride.drop_location}</td>
                      <td>INR {ride.fare}</td>
                      <td>{ride.ride_status}</td>
                      <td>{ride.ride_time}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}

          {adminSection === 'reports' && (
            <section className="panel">
              <h2>Reports (LAB-6 Query Style)</h2>
              <select value={selectedQuery} onChange={(event) => runQuery(event.target.value)}>
                {queryOptions.map((option) => (
                  <option key={option.value || 'default'} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>

              {sqlShown && <div className="sql-box">{sqlShown}</div>}

              <div className="query-list">
                {queryResult.map((item) => (
                  <p key={item}>{item}</p>
                ))}
              </div>
            </section>
          )}

          {sqlShown && (
            <footer className="live-sql">
              <strong>Last SQL:</strong> {sqlShown}
            </footer>
          )}
        </main>
      )}
    </div>
  );
}

export default App;