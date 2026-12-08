// Saves players and their points to Cloud Firestore (Firebase project appinclass-2eb48).
// If Firebase can't load (offline, blocked), the game keeps working with localStorage only.
var Cloud = (function () {
  var firebaseConfig = {
    apiKey: "AIzaSyAcCjbXWDCV4ijG96noev-tucNEvjQkk_s",
    authDomain: "appinclass-2eb48.firebaseapp.com",
    projectId: "appinclass-2eb48",
    storageBucket: "appinclass-2eb48.firebasestorage.app",
    messagingSenderId: "251665218140",
    appId: "1:251665218140:web:773d53889c48f4bfc04499",
    measurementId: "G-XPQ3LX61MJ"
  };

  var db = null;
  try {
    if (window.firebase) {
      if (!firebase.apps.length) firebase.initializeApp(firebaseConfig);
      db = firebase.firestore();
    }
  } catch (e) {
    console.warn('Firebase is not available, points are saved in this browser only.', e);
  }

  return {
    ready: function () { return !!db; },

    // Writes the player's name, total points and points per room to players/{id}.
    savePlayer: function (player) {
      if (!db || !player || !player.id) return Promise.resolve();
      return db.collection('players').doc(player.id).set({
        name: player.name,
        points: player.points,
        rooms: player.rooms,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      }).catch(function (e) { console.warn('Could not save to Firestore', e); });
    },

    // Returns the players with the most points, best first.
    topPlayers: function (count) {
      if (!db) return Promise.resolve([]);
      return db.collection('players').orderBy('points', 'desc').limit(count || 10).get()
        .then(function (snap) {
          return snap.docs.map(function (doc) { var d = doc.data(); d.id = doc.id; return d; });
        });
    }
  };
})();
