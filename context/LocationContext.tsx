import { membershipService } from "@/api/services/membershipService";
import { getPreference, savePreference } from "@/utils/preferences";
import { createContext, useContext, useEffect, useState } from "react";
import { useAuthContext } from "./AuthContext";

interface LocationContextType {
  selectedLocation: string | null;
  setSelectedLocation: (location: string) => void;
  locations: string[];
  setLocations: (locations: string[]) => void;
  isLocationReady: boolean;
}

const LocationContext = createContext<LocationContextType>({
    selectedLocation: null,
    setSelectedLocation: () => {},
    locations: [],
    setLocations: () => {},
    isLocationReady: false,
});

// choose first location from user's memberships
export const LocationProvider = ({ children }: { children: React.ReactNode }) => {
    const { user, isCheckingAuth } = useAuthContext();
    const [selectedLocation, setSelectedLocation] = useState<string | null>(null);
    const [locations, setLocations] = useState<string[]>([]);
    const [isLocationReady, setIsLocationReady] = useState(false);

    useEffect(() => {
        if (isCheckingAuth) return;

        const initializeLocation = async () => {
            const userID = user?.sub;
            if (!userID) {
                setSelectedLocation(null);
                setLocations([]);
                setIsLocationReady(true);
                return;
            }

            try {
                const memberships = await membershipService.getMembershipsByUserId(userID);
                const savedLocation = await getPreference("selectedLocation");
                setSelectedLocation(savedLocation ?? memberships[0]?.location_id ?? null);
                setLocations(memberships.map((membership) => membership.location_id));
            } finally {
                setIsLocationReady(true);
            }
        }
        initializeLocation();
    }, [user, isCheckingAuth]);

    useEffect(() => {
        if (selectedLocation) {
            savePreference("selectedLocation", selectedLocation);
        }
    }, [selectedLocation]);

    return <LocationContext.Provider value={{ selectedLocation, setSelectedLocation, locations, setLocations, isLocationReady }}>{children}</LocationContext.Provider>;
};

export const useLocationContext = () => useContext(LocationContext);
