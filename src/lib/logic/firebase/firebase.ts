import { initializeApp } from 'firebase/app';

const firebaseConfig = {
	apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyBHdepwE7M4Byu2lFtX2s__9COcMdvXu7Q',
	authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'r34-react.firebaseapp.com',
	databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL || 'https://r34-react.firebaseio.com',
	projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'r34-react',
	storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'r34-react.appspot.com',
	messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '844749417844',
	appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:844749417844:web:3d1a590b58568e472dd021',
	measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-H9MD9SS1LS'
};

initializeApp(firebaseConfig);
