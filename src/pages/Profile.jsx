import React, { useEffect, useState } from "react";

import {
  Box,
  Grid,
  Card,
  Typography,
  TextField,
  Button,
  Avatar,
  Chip,
  Alert,
  CircularProgress,
} from "@mui/material";

import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import BusinessRoundedIcon from "@mui/icons-material/BusinessRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import SaveRoundedIcon from "@mui/icons-material/SaveRounded";

import { useGym } from "../context/GymContext";

const API_URL = "http://localhost:3000/admin";
const STORAGE_KEY = "fitManageUserProfile";

const getSavedProfile = (userProfile) => {
  try {
    const savedProfile = localStorage.getItem(STORAGE_KEY);

    if (savedProfile) {
      return {
        ...userProfile,
        ...JSON.parse(savedProfile),
      };
    }
  } catch (error) {
    console.error("Error loading local profile:", error);
  }

  return { ...userProfile };
};

const Profile = () => {
  const { userProfile, setUserProfile } = useGym();

  const [formData, setFormData] = useState(() =>
    getSavedProfile(userProfile || {}),
  );

  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Load profile from db.json
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);

        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error("Failed to fetch profile");
        }

        const adminData = await response.json();

        if (adminData.length > 0) {
          const profile = adminData[0];

          setFormData((prev) => ({
            ...prev,
            ...profile,
          }));

          setUserProfile((prev) => ({
            ...prev,
            ...profile,
          }));

          localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
        }
      } catch (error) {
        console.error("Error loading profile:", error);

        setErrorMsg(
          "Unable to load profile. Please check whether JSON Server is running.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [setUserProfile]);

  // Handle input changes
  const handleChange = (field) => (e) => {
    const value = e.target.value;

    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    setSuccessMsg("");
    setErrorMsg("");
  };

  // Save profile to db.json
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    setSaving(true);
    setSuccessMsg("");
    setErrorMsg("");

    try {
      const updatedProfile = {
        ...formData,
        name: (formData.name || "").trim(),
        email: (formData.email || "").trim(),
        phone: (formData.phone || "").trim(),
        avatar: (formData.avatar || "").trim(),
        gymName: (formData.gymName || "").trim(),
        capacity: formData.capacity || "",
        location: (formData.location || "").trim(),
        operatingHours: (formData.operatingHours || "").trim(),
        currency: (formData.currency || "INR").trim(),
        role: formData.role || "Super Admin",
      };

      // Fetch existing admin profiles
      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Unable to fetch admin data");
      }

      const adminData = await response.json();

      let saveResponse;
      let savedProfile;

      if (adminData.length > 0) {
        // Update existing profile
        const adminId = adminData[0].id;

        saveResponse = await fetch(
          `${API_URL}/${encodeURIComponent(adminId)}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              ...updatedProfile,
              id: adminId,
            }),
          },
        );

        if (!saveResponse.ok) {
          throw new Error("Unable to update profile");
        }

        savedProfile = await saveResponse.json();
      } else {
        // Create a new profile
        saveResponse = await fetch(API_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(updatedProfile),
        });

        if (!saveResponse.ok) {
          throw new Error("Unable to create profile");
        }

        savedProfile = await saveResponse.json();
      }

      // Update React state
      setFormData(savedProfile);
      setUserProfile((prev) => ({
        ...prev,
        ...savedProfile,
      }));

      // Keep a local backup
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedProfile));

      setSuccessMsg("Profile settings updated successfully!");
    } catch (error) {
      console.error("Error saving profile:", error);

      setErrorMsg(
        "Unable to save profile. Please check JSON Server and try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  const inputStyle = {
    "& .MuiOutlinedInput-root": {
      borderRadius: "10px",
    },
  };

  const cardStyle = {
    borderRadius: "16px",
    border: "1px solid #E6E8EC",
    boxShadow: "0 2px 10px rgba(0,0,0,0.02)",
    p: { xs: 2, sm: 3 },
    mb: 4,
    backgroundColor: "#FFFFFF",
  };

  const saveButtonStyle = {
    backgroundColor: "#B7F34A",
    color: "#171A1F",
    fontWeight: 700,
    py: 1.2,
    px: 3,
    borderRadius: "10px",
    boxShadow: "0 4px 14px rgba(183, 243, 74, 0.35)",
    "&:hover": {
      backgroundColor: "#A3E337",
      boxShadow: "0 6px 20px rgba(183, 243, 74, 0.45)",
    },
    "&.Mui-disabled": {
      backgroundColor: "#D1D5DB",
      color: "#64748B",
    },
  };

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: "60vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 2,
        }}
      >
        <CircularProgress sx={{ color: "#171A1F" }} />

        <Typography sx={{ color: "#64748B" }}>Loading profile...</Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        p: { xs: 2, sm: 3, md: 4 },
        maxWidth: 1200,
        mx: "auto",
      }}
    >
      {/* Page Header */}
      <Box sx={{ mb: 4 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 1.5,
            mb: 0.5,
          }}
        >
          <Typography
            variant="h4"
            sx={{
              fontWeight: 800,
              color: "#171A1F",
              letterSpacing: "-0.02em",
            }}
          >
            Club & Administrator Profile
          </Typography>

          <Chip
            label={formData.role || "Super Admin"}
            size="small"
            sx={{
              backgroundColor: "#171A1F",
              color: "#B7F34A",
              fontWeight: 700,
              fontSize: "0.75rem",
            }}
          />
        </Box>

        <Typography variant="body2" sx={{ color: "#64748B" }}>
          Manage your gym details and administrator information.
        </Typography>
      </Box>

      {/* Success Message */}
      {successMsg && (
        <Alert
          icon={<CheckCircleRoundedIcon fontSize="inherit" />}
          severity="success"
          onClose={() => setSuccessMsg("")}
          sx={{ mb: 3, borderRadius: "12px" }}
        >
          {successMsg}
        </Alert>
      )}

      {/* Error Message */}
      {errorMsg && (
        <Alert
          severity="error"
          onClose={() => setErrorMsg("")}
          sx={{ mb: 3, borderRadius: "12px" }}
        >
          {errorMsg}
        </Alert>
      )}

      <Box component="form" onSubmit={handleSubmit}>
        {/* Profile Banner */}
        <Card
          sx={{
            borderRadius: "20px",
            border: "1px solid #E6E8EC",
            boxShadow: "0 4px 16px rgba(0,0,0,0.03)",
            p: { xs: 2.5, sm: 3.5 },
            mb: 4,
            backgroundColor: "#FFFFFF",
          }}
        >
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              alignItems: { xs: "flex-start", sm: "center" },
              justifyContent: "space-between",
              gap: 3,
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 2.5,
                minWidth: 0,
              }}
            >
              <Avatar
                src={formData.avatar || ""}
                alt={formData.name || "Administrator"}
                sx={{
                  width: 84,
                  height: 84,
                  flexShrink: 0,
                  borderRadius: "18px",
                  border: "3px solid #171A1F",
                  backgroundColor: "#171A1F",
                  color: "#B7F34A",
                  fontSize: 28,
                  fontWeight: 800,
                }}
              >
                {formData.name?.charAt(0)?.toUpperCase()}
              </Avatar>

              <Box sx={{ minWidth: 0 }}>
                <Typography
                  variant="h5"
                  sx={{
                    fontWeight: 800,
                    color: "#171A1F",
                    mb: 0.5,
                    overflowWrap: "anywhere",
                  }}
                >
                  {formData.name || "Administrator"}
                </Typography>

                <Typography
                  variant="body2"
                  sx={{
                    color: "#64748B",
                    mb: 1,
                    overflowWrap: "anywhere",
                  }}
                >
                  {formData.role || "Super Admin"} •{" "}
                  {formData.email || "No email added"}
                </Typography>

                <Chip
                  label={formData.gymName || "Gym Name Not Set"}
                  size="small"
                  sx={{
                    backgroundColor: "#F1F5F9",
                    color: "#171A1F",
                    fontWeight: 700,
                  }}
                />
              </Box>
            </Box>

            <Button
              type="submit"
              variant="contained"
              disabled={saving}
              startIcon={
                saving ? (
                  <CircularProgress size={18} color="inherit" />
                ) : (
                  <SaveRoundedIcon />
                )
              }
              sx={saveButtonStyle}
            >
              {saving ? "Saving..." : "Save Profile Changes"}
            </Button>
          </Box>
        </Card>

        {/* Manager Details */}
        <Card sx={cardStyle}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.2,
              mb: 2.5,
            }}
          >
            <PersonRoundedIcon sx={{ color: "#171A1F", fontSize: 22 }} />

            <Typography variant="h6" sx={{ fontWeight: 800, color: "#171A1F" }}>
              Manager Details
            </Typography>
          </Box>

          <Grid container spacing={2.5}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Full Name"
                value={formData.name || ""}
                onChange={handleChange("name")}
                size="small"
                required
                sx={inputStyle}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Official Email"
                type="email"
                value={formData.email || ""}
                onChange={handleChange("email")}
                size="small"
                required
                sx={inputStyle}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Direct Phone"
                type="tel"
                value={formData.phone || ""}
                onChange={handleChange("phone")}
                size="small"
                sx={inputStyle}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Avatar Image URL"
                value={formData.avatar || ""}
                onChange={handleChange("avatar")}
                size="small"
                sx={inputStyle}
              />
            </Grid>
          </Grid>
        </Card>

        {/* Gym Details */}
        <Card sx={cardStyle}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.2,
              mb: 2.5,
            }}
          >
            <BusinessRoundedIcon sx={{ color: "#171A1F", fontSize: 22 }} />

            <Typography variant="h6" sx={{ fontWeight: 800, color: "#171A1F" }}>
              Gym Club Details & Facility Information
            </Typography>
          </Box>

          <Grid container spacing={2.5}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Gym Brand Name"
                value={formData.gymName || ""}
                onChange={handleChange("gymName")}
                size="small"
                required
                sx={inputStyle}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Maximum Facility Capacity"
                type="number"
                value={formData.capacity ?? ""}
                onChange={handleChange("capacity")}
                inputProps={{ min: 1 }}
                size="small"
                sx={inputStyle}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Facility Address"
                value={formData.location || ""}
                onChange={handleChange("location")}
                size="small"
                sx={inputStyle}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Operating Hours"
                placeholder="e.g. 6:00 AM - 10:00 PM"
                value={formData.operatingHours || ""}
                onChange={handleChange("operatingHours")}
                size="small"
                sx={inputStyle}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                select
                SelectProps={{ native: true }}
                label="Currency"
                value={formData.currency || "INR"}
                onChange={handleChange("currency")}
                size="small"
                sx={inputStyle}
              >
                <option value="INR">INR - Indian Rupee (₹)</option>
                <option value="USD">USD - US Dollar ($)</option>
                <option value="EUR">EUR - Euro (€)</option>
                <option value="GBP">GBP - British Pound (£)</option>
                <option value="AED">AED - UAE Dirham</option>
              </TextField>
            </Grid>
          </Grid>
        </Card>

        {/* Save All Changes */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            mb: 4,
          }}
        >
          <Button
            type="submit"
            variant="contained"
            disabled={saving}
            startIcon={
              saving ? (
                <CircularProgress size={18} color="inherit" />
              ) : (
                <SaveRoundedIcon />
              )
            }
            sx={{
              ...saveButtonStyle,
              px: 4,
              py: 1.3,
            }}
          >
            {saving ? "Saving..." : "Save All Changes"}
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default Profile;
