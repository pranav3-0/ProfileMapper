import { GoogleMap, Marker, InfoWindow, useLoadScript } from "@react-google-maps/api";
import { useState, useEffect } from "react";
import { getGoogleMapsApiKey } from "../services/api";
import styles from "./MapComponent.module.css";

const containerStyle = { width: "100%", height: "400px" };

export default function MapComponent({ latitude, longitude, name }) {
  const [apiKey, setApiKey] = useState(null);
  const [apiKeyError, setApiKeyError] = useState(null);
  const [loadingKey, setLoadingKey] = useState(true);

  useEffect(() => {
    // Try to get API key from environment variable first, then from server
    const envKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
    if (envKey) {
      console.log("Using API key from environment variable");
      setApiKey(envKey);
      setLoadingKey(false);
    } else {
      // Fetch from server
      console.log("Fetching API key from server...");
      const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";
      console.log("API URL:", API_URL);
      
      // Fetch API key directly (skip test endpoint to avoid issues)
      getGoogleMapsApiKey()
        .then((response) => {
          if (response.data && response.data.apiKey) {
            console.log("API key loaded successfully from server");
            setApiKey(response.data.apiKey);
            setLoadingKey(false);
          } else {
            throw new Error("Invalid API key response from server");
          }
        })
        .catch((error) => {
          console.error("Error fetching API key:", error);
          if (error.code === 'ECONNREFUSED' || error.message.includes('Failed to fetch') || error.message.includes('Network Error')) {
            setApiKeyError(`Cannot connect to server at ${API_URL}. Please make sure the server is running with "npm run server" from the ProfileMapper\\ProfileMapper directory.`);
          } else if (error.response?.status === 404) {
            setApiKeyError(`API key endpoint not found. Please restart the server to load the latest code.`);
          } else if (error.response?.status === 500) {
            setApiKeyError(`Server error. Please check the server console for details.`);
          } else {
            setApiKeyError(`Failed to load Google Maps API key: ${error.message || error.response?.data?.error || 'Unknown error'}. Please ensure the .enc file exists with your API key and the server is running.`);
          }
          setLoadingKey(false);
        });
    }
  }, []);

  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: apiKey || "",
    libraries: ["places"]
  });

  const [infoOpen, setInfoOpen] = useState(true);

  if (loadingKey) {
    return <div>Loading API key...</div>;
  }

  if (apiKeyError) {
    return <div className={styles.error}>Error: {apiKeyError}</div>;
  }

  if (!apiKey) {
    return <div className={styles.error}>Google Maps API key is not configured. Please add your API key to the .enc file.</div>;
  }

  if (loadError) {
    console.error("Google Maps load error:", loadError);
    return (
      <div className={styles.error}>
        <p><strong>Error loading map:</strong> {loadError.message}</p>
        <p>Please check your Google Maps API key and ensure it's valid.</p>
      </div>
    );
  }

  if (!isLoaded) {
    return <div>Loading map...</div>;
  }

  if (!latitude || !longitude) {
    return <div className={styles.error}>Invalid location coordinates.</div>;
  }

  return (
    <div className={styles.mapContainer}>
      <GoogleMap
        mapContainerStyle={containerStyle}
        center={{ lat: latitude, lng: longitude }}
        zoom={12}
      >
        <Marker position={{ lat: latitude, lng: longitude }} onClick={() => setInfoOpen(!infoOpen)} />
        {infoOpen && (
          <InfoWindow position={{ lat: latitude, lng: longitude }} onCloseClick={() => setInfoOpen(false)}>
            <div><strong>{name}</strong></div>
          </InfoWindow>
        )}
      </GoogleMap>
    </div>
  );
}
