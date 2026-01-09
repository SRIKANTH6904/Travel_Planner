import React, { useState, useEffect } from 'react';
import { Plus, Users, MapPin, DollarSign, Calendar, Plane, Hotel, Coffee, ShoppingBag, Receipt, ArrowRight, Trash2, Clock } from 'lucide-react';

import { initialUsers, initialTrips, initialExpenses, initialItinerary } from './data/initialData';
import Modal from './components/Modal';
import TripForm from './components/TripForm';
import ExpenseForm from './components/ExpenseForm';
import ItineraryForm from './components/ItineraryForm';

const TravelPlannerApp = () => {
  const [currentUser] = useState(initialUsers[0]);
  const [trips, setTrips] = useState(initialTrips);
  const [expenses, setExpenses] = useState(initialExpenses);
  const [itinerary, setItinerary] = useState(initialItinerary);
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [view, setView] = useState('trips'); // trips, expenses, itinerary

  const [showTripModal, setShowTripModal] = useState(false);
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [showItineraryModal, setShowItineraryModal] = useState(false);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const showNotification = (message) => {
    setNotification(message);
  };

  const handleCreateTrip = (tripData) => {
    const newTrip = {
      ...tripData,
      id: Date.now().toString(),
      members: [currentUser.id],
      status: 'planning'
    };
    setTrips([...trips, newTrip]);
    setShowTripModal(false);
    showNotification('✅ Trip created successfully!');
  };

  const handleDeleteTrip = (tripId) => {
    if (window.confirm('Are you sure you want to delete this trip?')) {
      setTrips(trips.filter(t => t.id !== tripId));
      setExpenses(expenses.filter(e => e.tripId !== tripId));
      setItinerary(itinerary.filter(i => i.tripId !== tripId));
      setSelectedTrip(null);
      showNotification('🗑️ Trip deleted');
    }
  };

  const handleAddExpense = (expenseData) => {
    const newExpense = {
      ...expenseData,
      id: Date.now().toString(),
      tripId: selectedTrip.id
    };
    setExpenses([...expenses, newExpense]);
    setShowExpenseModal(false);
    showNotification('💰 Expense added successfully!');
  };

  const handleDeleteExpense = (expenseId) => {
    if (window.confirm('Delete this expense?')) {
      setExpenses(expenses.filter(e => e.id !== expenseId));
      showNotification('🗑️ Expense deleted');
    }
  };

  const handleAddItinerary = (itineraryData) => {
    const newItem = {
      ...itineraryData,
      id: Date.now().toString(),
      tripId: selectedTrip.id
    };
    setItinerary([...itinerary, newItem]);
    setShowItineraryModal(false);
    showNotification('📍 Activity added to itinerary!');
  };

  const handleDeleteItinerary = (itemId) => {
    if (window.confirm('Delete this activity?')) {
      setItinerary(itinerary.filter(i => i.id !== itemId));
      showNotification('🗑️ Activity deleted');
    }
  };

  const getTripExpenses = (tripId) => expenses.filter(e => e.tripId === tripId);
  const getTripItinerary = (tripId) => itinerary.filter(i => i.tripId === tripId).sort((a, b) => a.day - b.day);

  const calculateSettlements = (tripId) => {
    const tripExpenses = getTripExpenses(tripId);
    const trip = trips.find(t => t.id === tripId);
    if (!trip) return [];

    const balances = {};
    trip.members.forEach(userId => balances[userId] = 0);

    tripExpenses.forEach(expense => {
      const splitAmount = expense.amount / expense.splitBetween.length;
      balances[expense.paidBy] += expense.amount;
      expense.splitBetween.forEach(userId => {
        balances[userId] -= splitAmount;
      });
    });

    const settlements = [];
    const debtors = Object.entries(balances).filter(([_, balance]) => balance < -0.01);
    const creditors = Object.entries(balances).filter(([_, balance]) => balance > 0.01);

    debtors.forEach(([debtorId, debtAmount]) => {
      creditors.forEach(([creditorId, creditAmount]) => {
        if (Math.abs(debtAmount) > 0.01 && creditAmount > 0.01) {
          const settleAmount = Math.min(Math.abs(debtAmount), creditAmount);
          settlements.push({
            from: initialUsers.find(u => u.id === debtorId),
            to: initialUsers.find(u => u.id === creditorId),
            amount: settleAmount
          });
          balances[debtorId] += settleAmount;
          balances[creditorId] -= settleAmount;
        }
      });
    });

    return settlements;
  };

  // Dashboard View
  if (!selectedTrip) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        {/* Notification */}
        {notification && (
          <div className="fixed top-4 right-4 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-pulse">
            {notification}
          </div>
        )}

        {/* Header */}
        <div className="bg-white shadow-lg">
          <div className="max-w-7xl mx-auto px-4 py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-3 rounded-xl">
                  <Plane className="text-white" size={32} />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-gray-800">Travel Planner</h1>
                  <p className="text-gray-600">Plan trips & split expenses effortlessly</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-2xl">{currentUser.avatar}</span>
                <div>
                  <div className="font-medium text-gray-800">{currentUser.name}</div>
                  <div className="text-sm text-gray-600">{currentUser.email}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Dashboard Content */}
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">My Trips</h2>
              <p className="text-gray-600">You have {trips.length} trip(s)</p>
            </div>
            <button
              onClick={() => setShowTripModal(true)}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg flex items-center gap-2 hover:bg-blue-700 shadow-lg"
            >
              <Plus size={20} /> Create New Trip
            </button>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {trips.map(trip => {
              const tripExpenses = getTripExpenses(trip.id);
              const totalSpent = tripExpenses.reduce((sum, exp) => sum + exp.amount, 0);
              const budgetUsed = ((totalSpent / trip.budget) * 100).toFixed(0);

              return (
                <div
                  key={trip.id}
                  className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition cursor-pointer"
                  onClick={() => setSelectedTrip(trip)}
                >
                  <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-6 text-white">
                    <div className="flex items-start justify-between mb-4">
                      <div className="text-5xl">{trip.image}</div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteTrip(trip.id);
                        }}
                        className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                    <h3 className="text-2xl font-bold mb-2">{trip.name}</h3>
                    <div className="flex items-center gap-2 text-blue-100">
                      <MapPin size={16} />
                      <span>{trip.destination}</span>
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="space-y-3 text-sm">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-gray-600">
                          <Calendar size={16} />
                          <span>Dates</span>
                        </div>
                        <span className="font-medium text-gray-800">
                          {new Date(trip.startDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} -
                          {new Date(trip.endDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-gray-600">
                          <Users size={16} />
                          <span>Members</span>
                        </div>
                        <div className="flex -space-x-2">
                          {trip.members.slice(0, 3).map(userId => {
                            const user = initialUsers.find(u => u.id === userId);
                            return (
                              <span key={userId} className="text-xl border-2 border-white rounded-full">
                                {user?.avatar}
                              </span>
                            );
                          })}
                          {trip.members.length > 3 && (
                            <span className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-xs font-bold border-2 border-white">
                              +{trip.members.length - 3}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-gray-600">
                          <DollarSign size={16} />
                          <span>Budget</span>
                        </div>
                        <span className="font-medium text-gray-800">₹{trip.budget.toLocaleString()}</span>
                      </div>

                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-gray-600">Spent</span>
                          <span className="font-medium text-gray-800">₹{totalSpent.toLocaleString()} ({budgetUsed}%)</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${budgetUsed > 90 ? 'bg-red-500' : budgetUsed > 70 ? 'bg-yellow-500' : 'bg-green-500'
                              }`}
                            style={{ width: `${Math.min(budgetUsed, 100)}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${trip.status === 'active' ? 'bg-green-100 text-green-700' :
                          trip.status === 'planning' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-gray-100 text-gray-700'
                        }`}>
                        {trip.status.toUpperCase()}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {trips.length === 0 && (
            <div className="text-center py-16">
              <div className="text-6xl mb-4">✈️</div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">No trips yet</h3>
              <p className="text-gray-600 mb-6">Create your first trip to get started!</p>
              <button
                onClick={() => setShowTripModal(true)}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg inline-flex items-center gap-2 hover:bg-blue-700"
              >
                <Plus size={20} /> Create Trip
              </button>
            </div>
          )}
        </div>

        {/* Modals */}
        <Modal isOpen={showTripModal} onClose={() => setShowTripModal(false)} title="Create New Trip">
          <TripForm onSubmit={handleCreateTrip} onCancel={() => setShowTripModal(false)} />
        </Modal>
      </div>
    );
  }

  // Trip Details View
  const tripExpenses = getTripExpenses(selectedTrip.id);
  const tripItinerary = getTripItinerary(selectedTrip.id);
  const settlements = calculateSettlements(selectedTrip.id);
  const totalSpent = tripExpenses.reduce((sum, exp) => sum + exp.amount, 0);

  const categoryIcons = {
    transport: <Plane size={20} />,
    accommodation: <Hotel size={20} />,
    food: <Coffee size={20} />,
    activities: <ShoppingBag size={20} />,
    shopping: <ShoppingBag size={20} />,
    other: <Receipt size={20} />
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Notification */}
      {notification && (
        <div className="fixed top-4 right-4 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-pulse">
          {notification}
        </div>
      )}

      {/* Header */}
      <div className="bg-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSelectedTrip(null)}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <ArrowRight size={24} className="transform rotate-180" />
              </button>
              <div className="text-3xl">{selectedTrip.image}</div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">{selectedTrip.name}</h1>
                <p className="text-gray-600">{selectedTrip.destination}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-2xl">{currentUser.avatar}</span>
              <span className="font-medium">{currentUser.name}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white border-b sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-1">
            <button
              onClick={() => setView('expenses')}
              className={`px-6 py-3 font-medium ${view === 'expenses'
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-600 hover:text-gray-800'
                }`}
            >
              💰 Expenses
            </button>
            <button
              onClick={() => setView('settlements')}
              className={`px-6 py-3 font-medium ${view === 'settlements'
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-600 hover:text-gray-800'
                }`}
            >
              🤝 Settlements
            </button>
            <button
              onClick={() => setView('itinerary')}
              className={`px-6 py-3 font-medium ${view === 'itinerary'
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-600 hover:text-gray-800'
                }`}
            >
              📅 Itinerary
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Budget Overview */}
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl shadow-lg p-6 text-white mb-6">
          <div className="grid md:grid-cols-4 gap-6">
            <div>
              <div className="text-purple-200 text-sm mb-1">Total Budget</div>
              <div className="text-3xl font-bold">₹{selectedTrip.budget.toLocaleString()}</div>
            </div>
            <div>
              <div className="text-purple-200 text-sm mb-1">Total Spent</div>
              <div className="text-3xl font-bold">₹{totalSpent.toLocaleString()}</div>
            </div>
            <div>
              <div className="text-purple-200 text-sm mb-1">Remaining</div>
              <div className="text-3xl font-bold">₹{(selectedTrip.budget - totalSpent).toLocaleString()}</div>
            </div>
            <div>
              <div className="text-purple-200 text-sm mb-1">Expenses</div>
              <div className="text-3xl font-bold">{tripExpenses.length}</div>
            </div>
          </div>
        </div>

        {/* Expenses View */}
        {view === 'expenses' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">All Expenses</h2>
              <button
                onClick={() => setShowExpenseModal(true)}
                className="bg-green-600 text-white px-6 py-3 rounded-lg flex items-center gap-2 hover:bg-green-700 shadow-lg"
              >
                <Plus size={20} /> Add Expense
              </button>
            </div>

            {tripExpenses.length === 0 ? (
              <div className="bg-white rounded-xl shadow-lg p-12 text-center">
                <div className="text-6xl mb-4">💸</div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">No expenses yet</h3>
                <p className="text-gray-600 mb-6">Start tracking your trip expenses</p>
                <button
                  onClick={() => setShowExpenseModal(true)}
                  className="bg-green-600 text-white px-6 py-3 rounded-lg inline-flex items-center gap-2 hover:bg-green-700"
                >
                  <Plus size={20} /> Add First Expense
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {tripExpenses.map(expense => {
                  const paidByUser = initialUsers.find(u => u.id === expense.paidBy);
                  return (
                    <div key={expense.id} className="bg-white rounded-xl shadow p-4 flex items-center justify-between hover:shadow-lg transition">
                      <div className="flex items-center gap-4">
                        <div className="bg-blue-100 p-3 rounded-lg text-blue-600">
                          {categoryIcons[expense.category]}
                        </div>
                        <div>
                          <div className="font-bold text-gray-800">{expense.description}</div>
                          <div className="text-sm text-gray-600">
                            Paid by {paidByUser?.name} • Split {expense.splitBetween.length} ways
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            {new Date(expense.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <div className="text-2xl font-bold text-gray-800">₹{expense.amount.toLocaleString()}</div>
                          <div className="text-sm text-gray-600">
                            ₹{(expense.amount / expense.splitBetween.length).toFixed(0)} per person
                          </div>
                        </div>
                        <button
                          onClick={() => handleDeleteExpense(expense.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                        >
                          <Trash2 size={20} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Settlements View */}
        {view === 'settlements' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Settlement Summary</h2>

            {settlements.length === 0 ? (
              <div className="bg-white rounded-xl shadow-lg p-12 text-center">
                <div className="text-6xl mb-4">🎉</div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">All Settled Up!</h3>
                <p className="text-gray-600">No pending settlements between members</p>
              </div>
            ) : (
              <div className="space-y-4">
                {settlements.map((settlement, idx) => (
                  <div key={idx} className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="text-center">
                          <div className="text-4xl mb-2">{settlement.from?.avatar}</div>
                          <div className="font-bold text-gray-800">{settlement.from?.name}</div>
                          <div className="text-sm text-gray-600">owes</div>
                        </div>
                      </div>

                      <div className="flex-1 mx-8">
                        <div className="flex items-center justify-center gap-3">
                          <div className="h-1 flex-1 bg-gradient-to-r from-red-400 to-green-400 rounded"></div>
                          <ArrowRight className="text-green-600" size={32} />
                          <div className="h-1 flex-1 bg-gradient-to-r from-red-400 to-green-400 rounded"></div>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-center">
                          <div className="text-4xl mb-2">{settlement.to?.avatar}</div>
                          <div className="font-bold text-gray-800">{settlement.to?.name}</div>
                          <div className="text-sm text-gray-600">receives</div>
                        </div>
                      </div>

                      <div className="ml-8 text-center bg-green-100 px-6 py-4 rounded-xl">
                        <div className="text-3xl font-bold text-green-700">₹{settlement.amount.toFixed(2)}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Individual Balances */}
            <div className="mt-8 bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Individual Balance Summary</h3>
              <div className="space-y-3">
                {selectedTrip.members.map(userId => {
                  const user = initialUsers.find(u => u.id === userId);
                  let balance = 0;

                  tripExpenses.forEach(expense => {
                    if (expense.paidBy === userId) {
                      balance += expense.amount;
                    }
                    if (expense.splitBetween.includes(userId)) {
                      balance -= expense.amount / expense.splitBetween.length;
                    }
                  });

                  return (
                    <div key={userId} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <span className="text-3xl">{user?.avatar}</span>
                        <span className="font-medium text-gray-800">{user?.name}</span>
                      </div>
                      <div className={`text-xl font-bold ${balance > 0.01 ? 'text-green-600' :
                          balance < -0.01 ? 'text-red-600' :
                            'text-gray-600'
                        }`}>
                        {balance > 0.01 ? '+' : ''}₹{balance.toFixed(2)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Itinerary View */}
        {view === 'itinerary' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Trip Itinerary</h2>
              <button
                onClick={() => setShowItineraryModal(true)}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg flex items-center gap-2 hover:bg-blue-700 shadow-lg"
              >
                <Plus size={20} /> Add Activity
              </button>
            </div>

            {tripItinerary.length === 0 ? (
              <div className="bg-white rounded-xl shadow-lg p-12 text-center">
                <div className="text-6xl mb-4">📅</div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">No itinerary yet</h3>
                <p className="text-gray-600 mb-6">Plan your day-by-day activities</p>
                <button
                  onClick={() => setShowItineraryModal(true)}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg inline-flex items-center gap-2 hover:bg-blue-700"
                >
                  <Plus size={20} /> Add First Activity
                </button>
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="space-y-6">
                  {tripItinerary.map((item, idx) => (
                    <div key={item.id} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full flex items-center justify-center font-bold text-lg">
                          {item.day}
                        </div>
                        {idx < tripItinerary.length - 1 && (
                          <div className="w-1 flex-1 bg-gradient-to-b from-blue-600 to-purple-600 my-2 rounded" />
                        )}
                      </div>
                      <div className="flex-1 pb-6">
                        <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-5 rounded-xl hover:shadow-md transition">
                          <div className="flex items-start justify-between mb-3">
                            <h4 className="text-xl font-bold text-gray-800">{item.title}</h4>
                            <div className="flex items-center gap-2">
                              <div className="flex items-center gap-1 text-blue-600 bg-white px-3 py-1 rounded-full text-sm font-medium">
                                <Clock size={14} />
                                {item.time}
                              </div>
                              <button
                                onClick={() => handleDeleteItinerary(item.id)}
                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                              >
                                <Trash2 size={18} />
                              </button>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 text-gray-700 mb-3">
                            <MapPin size={16} className="text-purple-600" />
                            <span className="font-medium">{item.location}</span>
                          </div>
                          {item.description && (
                            <p className="text-gray-600">{item.description}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modals */}
      <Modal isOpen={showExpenseModal} onClose={() => setShowExpenseModal(false)} title="Add New Expense">
        <ExpenseForm
          onSubmit={handleAddExpense}
          onCancel={() => setShowExpenseModal(false)}
          tripMembers={selectedTrip.members}
          users={initialUsers}
        />
      </Modal>

      <Modal isOpen={showItineraryModal} onClose={() => setShowItineraryModal(false)} title="Add Activity">
        <ItineraryForm
          onSubmit={handleAddItinerary}
          onCancel={() => setShowItineraryModal(false)}
          maxDay={tripItinerary.length > 0 ? Math.max(...tripItinerary.map(i => i.day)) : 0}
        />
      </Modal>
    </div>
  );
};

export default TravelPlannerApp;
