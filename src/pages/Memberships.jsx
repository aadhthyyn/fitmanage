import React, { useEffect, useState } from "react";
import {
  Box,
  Grid,
  Card,
  Typography,
  Button,
  Chip,
  Stack,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
} from "@mui/material";

import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import BoltRoundedIcon from "@mui/icons-material/BoltRounded";
import FitnessCenterRoundedIcon from "@mui/icons-material/FitnessCenterRounded";

import { useGym } from "../context/GymContext";

const defaultPlans = [
  {
    id: 1,
    name: "Basic",
    badge: "START YOUR JOURNEY",
    description: "Perfect for beginners starting their fitness journey.",
    price: 999,
    duration: "1 Month",
    popular: false,
    features: [
      "Access to Gym Equipment",
      "Locker Facility",
      "Basic Workout Support",
      "Standard Gym Hours",
    ],
  },
  {
    id: 2,
    name: "Standard",
    badge: "MOST CHOSEN",
    description: "Everything you need for consistent fitness progress.",
    price: 1499,
    duration: "3 Months",
    popular: true,
    features: [
      "All Basic Features",
      "Personal Training Guidance",
      "Group Workout Sessions",
      "Diet Consultation",
      "Extended Gym Access",
    ],
  },
  {
    id: 3,
    name: "Premium",
    badge: "ADVANCED FITNESS",
    description: "Advanced fitness support for serious gym members.",
    price: 2499,
    duration: "6 Months",
    popular: false,
    features: [
      "All Standard Features",
      "Personal Trainer Support",
      "Custom Workout Plans",
      "Nutrition Guidance",
      "Priority Equipment Access",
    ],
  },
  {
    id: 4,
    name: "Elite",
    badge: "ULTIMATE EXPERIENCE",
    description: "The complete fitness experience with premium benefits.",
    price: 3999,
    duration: "12 Months",
    popular: false,
    features: [
      "All Premium Features",
      "Dedicated Personal Trainer",
      "Advanced Diet Planning",
      "Special Fitness Programs",
      "Priority Membership Support",
    ],
  },
];

export const Memberships = () => {
  const { memberships } = useGym();

  const [plans, setPlans] = useState(
    Array.isArray(memberships) && memberships.length > 0
      ? memberships
      : defaultPlans,
  );

  const [selectedPlanToEdit, setSelectedPlanToEdit] = useState(null);
  const [editPrice, setEditPrice] = useState("");
  const [editName, setEditName] = useState("");
  const [editDuration, setEditDuration] = useState("");

  useEffect(() => {
    if (Array.isArray(memberships) && memberships.length > 0) {
      setPlans(memberships);
    }
  }, [memberships]);

  const handleOpenEdit = (plan) => {
    setSelectedPlanToEdit(plan);
    setEditPrice(plan.price);
    setEditName(plan.name);
    setEditDuration(plan.duration);
  };

  const handleSaveEdit = () => {
    if (
      !editName.trim() ||
      !editDuration.trim() ||
      editPrice === "" ||
      Number(editPrice) < 0
    ) {
      return;
    }

    setPlans((prev) =>
      prev.map((plan) =>
        plan.id === selectedPlanToEdit.id
          ? {
              ...plan,
              name: editName,
              price: Number(editPrice),
              duration: editDuration,
            }
          : plan,
      ),
    );

    setSelectedPlanToEdit(null);
  };

  return (
    <Box
      sx={{
        p: { xs: 2, sm: 3, md: 4 },
        maxWidth: 1600,
        mx: "auto",
        width: "100%",
      }}
    >
      {/* Page Header */}
      <Box sx={{ mb: 4 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: { xs: "flex-start", sm: "center" },
            flexDirection: { xs: "column", sm: "row" },
            gap: 1.5,
            mb: 1,
          }}
        >
          <Typography
            variant="h4"
            sx={{
              fontWeight: 800,
              color: "#171A1F",
              letterSpacing: "-0.02em",
              fontSize: { xs: "1.6rem", md: "2rem" },
            }}
          >
            Membership Plans & Pricing
          </Typography>

          <Chip
            label={`${plans.length} Active Tiers`}
            size="small"
            sx={{
              backgroundColor: "#171A1F",
              color: "#B7F34A",
              fontWeight: 700,
            }}
          />
        </Box>

        <Typography variant="body2" sx={{ color: "#64748B" }}>
          Configure gym tiers, perks, monthly fees, and subscription access
          controls.
        </Typography>
      </Box>

      {/* Membership Cards */}
      {plans.length > 0 ? (
        <Grid container spacing={3} sx={{ alignItems: "stretch" }}>
          {plans.map((plan) => {
            const isPopular = plan.popular;

            return (
              <Grid
                item
                xs={12}
                sm={6}
                lg={3}
                key={plan.id}
                sx={{ display: "flex" }}
              >
                <Card
                  sx={{
                    width: "100%",
                    minHeight: 480,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    borderRadius: "20px",
                    border: isPopular
                      ? "2px solid #171A1F"
                      : "1px solid #E6E8EC",
                    boxShadow: isPopular
                      ? "0 12px 32px rgba(23,26,31,0.08)"
                      : "0 2px 10px rgba(0,0,0,0.02)",
                    backgroundColor: "#FFFFFF",
                    position: "relative",
                    overflow: "hidden",
                    p: 3,
                    transition: "all 0.25s ease",
                    "&:hover": {
                      transform: "translateY(-4px)",
                      boxShadow: "0 16px 36px rgba(23,26,31,0.08)",
                    },
                  }}
                >
                  {/* Popular Tag */}
                  {isPopular && (
                    <Box
                      sx={{
                        position: "absolute",
                        top: 18,
                        right: 18,
                        backgroundColor: "#B7F34A",
                        color: "#171A1F",
                        fontWeight: 800,
                        fontSize: "0.7rem",
                        py: 0.5,
                        px: 1.2,
                        borderRadius: "8px",
                        display: "flex",
                        alignItems: "center",
                        gap: 0.5,
                      }}
                    >
                      <BoltRoundedIcon sx={{ fontSize: 14 }} />
                      MOST POPULAR
                    </Box>
                  )}

                  <Box>
                    <Typography
                      variant="caption"
                      sx={{
                        color: "#64748B",
                        fontWeight: 700,
                        fontSize: "0.75rem",
                        display: "block",
                        mb: 1,
                        mt: 1,
                      }}
                    >
                      {plan.badge}
                    </Typography>

                    <Typography
                      variant="h5"
                      sx={{
                        fontWeight: 800,
                        color: "#171A1F",
                        mb: 1,
                      }}
                    >
                      {plan.name}
                    </Typography>

                    <Typography
                      variant="body2"
                      sx={{
                        color: "#64748B",
                        fontSize: "0.82rem",
                        mb: 3,
                        minHeight: 40,
                      }}
                    >
                      {plan.description}
                    </Typography>

                    {/* Price */}
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "baseline",
                        mb: 3,
                      }}
                    >
                      <Typography
                        variant="h3"
                        sx={{
                          fontWeight: 800,
                          color: "#171A1F",
                          letterSpacing: "-0.03em",
                        }}
                      >
                        ₹{Number(plan.price).toLocaleString("en-IN")}
                      </Typography>

                      <Typography
                        variant="body2"
                        sx={{
                          color: "#64748B",
                          ml: 0.8,
                        }}
                      >
                        / month
                      </Typography>
                    </Box>

                    <Chip
                      label={`Term: ${plan.duration} Commitment`}
                      size="small"
                      sx={{
                        backgroundColor: "#F1F5F9",
                        color: "#334155",
                        fontWeight: 600,
                        mb: 3,
                      }}
                    />

                    <Divider sx={{ mb: 3, borderColor: "#F1F5F9" }} />

                    <Typography
                      variant="caption"
                      sx={{
                        color: "#171A1F",
                        fontWeight: 700,
                        display: "block",
                        mb: 1.5,
                      }}
                    >
                      INCLUDED AMENITIES
                    </Typography>

                    <Stack spacing={1.5} sx={{ mb: 3 }}>
                      {(plan.features || []).map((feat, idx) => (
                        <Box
                          key={idx}
                          sx={{
                            display: "flex",
                            alignItems: "flex-start",
                            gap: 1.2,
                          }}
                        >
                          <CheckCircleRoundedIcon
                            sx={{
                              color: isPopular ? "#15803D" : "#64748B",
                              fontSize: 18,
                              mt: 0.2,
                              flexShrink: 0,
                            }}
                          />

                          <Typography
                            variant="body2"
                            sx={{
                              color: "#334155",
                              fontSize: "0.82rem",
                            }}
                          >
                            {feat}
                          </Typography>
                        </Box>
                      ))}
                    </Stack>
                  </Box>

                  {/* Edit Button */}
                  <Box sx={{ pt: 2, borderTop: "1px solid #F1F5F9" }}>
                    <Button
                      fullWidth
                      variant={isPopular ? "contained" : "outlined"}
                      onClick={() => handleOpenEdit(plan)}
                      startIcon={<EditRoundedIcon />}
                      sx={{
                        py: 1.1,
                        borderRadius: "10px",
                        fontWeight: 700,
                        backgroundColor: isPopular ? "#171A1F" : "transparent",
                        color: isPopular ? "#B7F34A" : "#171A1F",
                        borderColor: "#E2E8F0",
                        "&:hover": {
                          backgroundColor: isPopular ? "#2A2F38" : "#F8FAFC",
                        },
                      }}
                    >
                      Edit Plan Settings
                    </Button>
                  </Box>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      ) : (
        <Box
          sx={{
            textAlign: "center",
            py: 8,
            backgroundColor: "#FFFFFF",
            borderRadius: 3,
          }}
        >
          <FitnessCenterRoundedIcon
            sx={{ fontSize: 50, color: "#94A3B8", mb: 2 }}
          />
          <Typography variant="h6" fontWeight={700}>
            No Membership Plans Found
          </Typography>
          <Typography color="text.secondary">
            Please add membership plans to get started.
          </Typography>
        </Box>
      )}

      {/* Edit Plan Dialog */}
      <Dialog
        open={Boolean(selectedPlanToEdit)}
        onClose={() => setSelectedPlanToEdit(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: { borderRadius: "16px" },
        }}
      >
        <DialogTitle
          sx={{
            backgroundColor: "#171A1F",
            color: "#FFFFFF",
            px: 3,
            py: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Typography variant="h6" fontWeight={700}>
            Modify Plan: {selectedPlanToEdit?.name}
          </Typography>

          <IconButton
            onClick={() => setSelectedPlanToEdit(null)}
            sx={{ color: "#FFFFFF" }}
          >
            <CloseRoundedIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ p: 3, pt: 3.5 }}>
          <Stack spacing={2.5}>
            <TextField
              fullWidth
              label="Plan Name"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              size="small"
            />

            <TextField
              fullWidth
              label="Monthly Fee (₹ INR)"
              type="number"
              value={editPrice}
              onChange={(e) => setEditPrice(e.target.value)}
              size="small"
              inputProps={{ min: 0 }}
            />

            <TextField
              fullWidth
              label="Duration Term"
              value={editDuration}
              onChange={(e) => setEditDuration(e.target.value)}
              size="small"
              placeholder="e.g. 1 Month, 3 Months, 12 Months"
            />
          </Stack>
        </DialogContent>

        <DialogActions
          sx={{
            p: 2.5,
            backgroundColor: "#F8FAFC",
            borderTop: "1px solid #E6E8EC",
          }}
        >
          <Button
            variant="outlined"
            onClick={() => setSelectedPlanToEdit(null)}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleSaveEdit}
            disabled={
              !editName.trim() ||
              !editDuration.trim() ||
              editPrice === "" ||
              Number(editPrice) < 0
            }
            sx={{
              backgroundColor: "#B7F34A",
              color: "#171A1F",
              fontWeight: 700,
              "&:hover": {
                backgroundColor: "#A3E337",
              },
            }}
          >
            Save Plan Updates
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Memberships;
