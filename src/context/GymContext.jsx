import React, {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";

import {
  getMembers,
  addMembers,
  updateMembers,
  deleteMembers,
} from "../services/GymAPi";

const GymContext = createContext(null);

// Get the current local date
const getLocalDate = () => {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

// Safely read data from localStorage
const getSavedData = (key, fallback = []) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch (error) {
    console.error(`Error reading ${key}:`, error);
    return fallback;
  }
};

export const GymProvider = ({ children }) => {
  const [members, setMembers] = useState([]);
  const [loadingMembers, setLoadingMembers] = useState(true);

  // Fetch members from JSON Server
  const fetchMembers = async () => {
    try {
      const response = await getMembers();

      setMembers(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Error fetching members:", error);
    } finally {
      setLoadingMembers(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  // Memberships
  const [memberships, setMemberships] = useState(() =>
    getSavedData("fitmanage_memberships")
  );

  // Trainers
  const [trainers, setTrainers] = useState(() =>
    getSavedData("fitmanage_trainers")
  );

  // Attendance
  const [attendance, setAttendance] = useState(() =>
    getSavedData("fitmanage_attendance")
  );

  // User profile
  const [userProfile, setUserProfile] = useState(() =>
    getSavedData("fitmanage_profile", {
      name: "Alex Vance",
      role: "General Manager & Head Trainer",
      email: "alex.vance@fitmanage.com",
      phone: "+1 (555) 880-3344",
      gymName: "FitManage Club Pro Downtown",
      location: "742 Broadway Blvd, Suite 400, New York, NY",
      operatingHours: "Monday - Sunday: 5:00 AM - 11:00 PM",
      capacity: "850 Members Peak",
      currency: "INR (₹)",
      avatar:
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80",
      notifications: {
        memberExpiryAlert: true,
        dailyAttendanceReport: true,
        trainerScheduleChanges: false,
        revenueMilestones: true,
      },
    })
  );

  // Authentication
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => localStorage.getItem("fitmanage_auth") === "true"
  );

  // Save data to localStorage
  useEffect(() => {
    localStorage.setItem(
      "fitmanage_memberships",
      JSON.stringify(memberships)
    );
  }, [memberships]);

  useEffect(() => {
    localStorage.setItem(
      "fitmanage_trainers",
      JSON.stringify(trainers)
    );
  }, [trainers]);

  useEffect(() => {
    localStorage.setItem(
      "fitmanage_attendance",
      JSON.stringify(attendance)
    );
  }, [attendance]);

  useEffect(() => {
    localStorage.setItem(
      "fitmanage_profile",
      JSON.stringify(userProfile)
    );
  }, [userProfile]);

  // Add member
  const addMember = async (newMember) => {
    const memberToAdd = {
      ...newMember,
      avatar:
        newMember.avatar ||
        "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80",
      joinDate: newMember.joinDate || getLocalDate(),
      attendanceRate: newMember.attendanceRate || "100%",
    };

    const response = await addMembers(memberToAdd);

    setMembers((prev) => [response.data, ...prev]);

    return response.data;
  };

  // Update member
  const updateMember = async (id, updatedFields) => {
    const existingMember = members.find(
      (member) => String(member.id) === String(id)
    );

    if (!existingMember) {
      throw new Error("Member not found");
    }

    const response = await updateMembers(id, {
      ...existingMember,
      ...updatedFields,
    });

    setMembers((prev) =>
      prev.map((member) =>
        String(member.id) === String(id)
          ? response.data
          : member
      )
    );

    return response.data;
  };

  // Delete member
  const deleteMember = async (id) => {
    await deleteMembers(id);

    setMembers((prev) =>
      prev.filter(
        (member) => String(member.id) !== String(id)
      )
    );

    setAttendance((prev) =>
      prev.filter(
        (record) => String(record.memberId) !== String(id)
      )
    );
  };

  // Get member by ID
  const getMemberById = (id) => {
    return members.find(
      (member) => String(member.id) === String(id)
    );
  };

  // Mark or update attendance
  const markAttendance = (
    memberId,
    status = "Present",
    zone = "Main Gym Floor",
    attendanceDate = getLocalDate()
  ) => {
    const member = members.find(
      (item) => String(item.id) === String(memberId)
    );

    if (!member) {
      console.error("Attendance failed: Member not found", memberId);
      return false;
    }

    const nowTime = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    setAttendance((prev) => {
      const existingIndex = prev.findIndex(
        (item) =>
          String(item.memberId) === String(memberId) &&
          item.date === attendanceDate
      );

      // Update existing attendance record
      if (existingIndex !== -1) {
        return prev.map((item, index) => {
          if (index !== existingIndex) {
            return item;
          }

          const wasPresent = item.status === "Present";

          return {
            ...item,
            memberId: member.id,
            memberName: member.name,
            avatar: member.avatar || "",
            plan: member.membership || "Standard Starter",
            date: attendanceDate,
            status,
            zone:
              status === "Present"
                ? zone
                : "-",
            checkInTime:
              status === "Present"
                ? wasPresent && item.checkInTime !== "-"
                  ? item.checkInTime
                  : nowTime
                : "-",
            checkOutTime:
              status === "Present"
                ? "In Session"
                : "-",
          };
        });
      }

      // Create a new attendance record
      const newRecord = {
        id: `ATT-${Date.now()}`,
        memberId: member.id,
        memberName: member.name,
        avatar: member.avatar || "",
        plan: member.membership || "Standard Starter",
        date: attendanceDate,
        checkInTime:
          status === "Present" ? nowTime : "-",
        checkOutTime:
          status === "Present" ? "In Session" : "-",
        status,
        zone:
          status === "Present"
            ? zone
            : "-",
      };

      return [newRecord, ...prev];
    });

    return true;
  };

  // Login
  const login = (email, password) => {
    setIsAuthenticated(true);
    localStorage.setItem("fitmanage_auth", "true");

    return true;
  };

  // Logout
  const logout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem("fitmanage_auth");
  };

  return (
    <GymContext.Provider
      value={{
        members,
        loadingMembers,

        memberships,
        setMemberships,

        trainers,
        setTrainers,

        attendance,
        setAttendance,

        userProfile,
        setUserProfile,

        isAuthenticated,
        login,
        logout,

        addMember,
        updateMember,
        deleteMember,
        getMemberById,
        markAttendance,
      }}
    >
      {children}
    </GymContext.Provider>
  );
};

export const useGym = () => {
  const context = useContext(GymContext);

  if (!context) {
    throw new Error(
      "useGym must be used within a GymProvider"
    );
  }

  return context;
};