import React, { useEffect, useState } from "react";

import {
  Box,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  Avatar,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  Stack,
  CircularProgress,
  MenuItem,
} from "@mui/material";

import AddRoundedIcon from "@mui/icons-material/AddRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import DeleteRoundedIcon from "@mui/icons-material/DeleteRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import EmailRoundedIcon from "@mui/icons-material/EmailRounded";
import CallRoundedIcon from "@mui/icons-material/CallRounded";
import FitnessCenterRoundedIcon from "@mui/icons-material/FitnessCenterRounded";
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import WorkspacePremiumRoundedIcon from "@mui/icons-material/WorkspacePremiumRounded";

import {
  getTrainersAPI,
  addTrainerAPI,
  editTrainerAPI,
  deleteTrainerAPI,
} from "../services/GymAPi";

const PRIMARY = "#171A1F";
const ACCENT = "#B7F34A";
const BACKGROUND = "#F8FAFC";
const BORDER = "#E6E8EC";
const TEXT_SECONDARY = "#64748B";

const initialFormData = {
  name: "",
  email: "",
  phone: "",
  specialization: "",
  experience: "",
  status: "Active",
  avatar: "",
};

const Trainers = () => {
  const [trainerList, setTrainerList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [openModal, setOpenModal] = useState(false);
  const [editingTrainer, setEditingTrainer] = useState(null);

  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const [trainerToDelete, setTrainerToDelete] = useState(null);

  const [searchValue, setSearchValue] = useState("");
  const [formData, setFormData] = useState(initialFormData);

  // Fetch trainers from JSON Server
  const fetchTrainers = async () => {
    try {
      const response = await getTrainersAPI();
      setTrainerList(response.data);
    } catch (error) {
      console.error("Error fetching trainers:", error);
      alert("Failed to load trainers. Please check JSON Server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrainers();
  }, []);

  // Open Add Trainer Modal
  const handleOpenAdd = () => {
    setEditingTrainer(null);
    setFormData({ ...initialFormData });
    setOpenModal(true);
  };

  // Open Edit Trainer Modal
  const handleOpenEdit = (trainer) => {
    setEditingTrainer(trainer);

    setFormData({
      name: trainer.name || "",
      email: trainer.email || "",
      phone: trainer.phone || "",
      specialization: trainer.specialization || "",
      experience: String(trainer.experience || "").replace(/\s*Years?$/i, ""),
      status: trainer.status || "Active",
      avatar: trainer.avatar || "",
    });

    setOpenModal(true);
  };

  // Close Add/Edit Modal
  const handleCloseModal = () => {
    if (saving) return;

    setOpenModal(false);
    setEditingTrainer(null);
    setFormData({ ...initialFormData });
  };

  // Handle Input Changes
  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Add or Edit Trainer
  const handleAddSubmit = async (event) => {
    event.preventDefault();

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.phone.trim() ||
      !formData.specialization.trim()
    ) {
      alert("Please fill in all required fields.");
      return;
    }

    if (
      formData.experience !== "" &&
      (!Number.isFinite(Number(formData.experience)) ||
        Number(formData.experience) < 0 ||
        !Number.isInteger(Number(formData.experience)))
    ) {
      alert("Please enter a valid whole number for experience.");
      return;
    }

    const trainerData = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      specialization: formData.specialization.trim(),
      experience: formData.experience
        ? `${formData.experience} ${
            Number(formData.experience) === 1 ? "Year" : "Years"
          }`
        : "0 Years",
      status: formData.status,
      avatar: formData.avatar.trim(),
    };

    setSaving(true);

    try {
      if (editingTrainer) {
        await editTrainerAPI(editingTrainer.id, {
          ...editingTrainer,
          ...trainerData,
        });
      } else {
        await addTrainerAPI({
          ...trainerData,
          activeClients: 0,
        });
      }

      await fetchTrainers();

      setOpenModal(false);
      setEditingTrainer(null);
      setFormData({ ...initialFormData });
    } catch (error) {
      console.error("Error saving trainer:", error);
      alert("Failed to save trainer. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  // Open Delete Confirmation
  const handleOpenDelete = (trainer) => {
    setTrainerToDelete(trainer);
    setOpenDeleteModal(true);
  };

  // Close Delete Confirmation
  const handleCloseDelete = () => {
    if (deleting) return;

    setOpenDeleteModal(false);
    setTrainerToDelete(null);
  };

  // Delete Trainer from JSON Server
  const handleConfirmDelete = async () => {
    if (!trainerToDelete || deleting) return;

    setDeleting(true);

    try {
      await deleteTrainerAPI(trainerToDelete.id);

      setTrainerList((previous) =>
        previous.filter((trainer) => trainer.id !== trainerToDelete.id),
      );

      setOpenDeleteModal(false);
      setTrainerToDelete(null);
    } catch (error) {
      console.error("Error deleting trainer:", error);
      alert("Failed to delete trainer. Please try again.");
    } finally {
      setDeleting(false);
    }
  };

  // Search Trainers
  const filteredTrainers = trainerList.filter((trainer) => {
    const search = searchValue.toLowerCase().trim();

    return (
      (trainer.name || "").toLowerCase().includes(search) ||
      (trainer.email || "").toLowerCase().includes(search) ||
      (trainer.specialization || "").toLowerCase().includes(search)
    );
  });

  return (
    <Box
      sx={{
        p: { xs: 2, sm: 3, md: 4 },
        minHeight: "100vh",
        backgroundColor: BACKGROUND,
        maxWidth: 1600,
        mx: "auto",
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: { xs: "flex-start", sm: "center" },
          flexDirection: { xs: "column", sm: "row" },
          gap: 2,
          mb: 4,
        }}
      >
        <Box>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 800,
              color: PRIMARY,
              mb: 1,
              letterSpacing: "-0.02em",
            }}
          >
            Trainers
          </Typography>

          <Typography sx={{ color: TEXT_SECONDARY }}>
            Manage your gym's trainers and fitness coaches.
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<AddRoundedIcon />}
          onClick={handleOpenAdd}
          sx={{
            backgroundColor: PRIMARY,
            color: ACCENT,
            textTransform: "none",
            fontWeight: 700,
            px: 3,
            py: 1.3,
            borderRadius: "10px",
            boxShadow: "0 4px 12px rgba(23,26,31,0.12)",
            "&:hover": {
              backgroundColor: "#2A2F38",
            },
          }}
        >
          Add Trainer
        </Button>
      </Box>

      {/* Search */}
      <TextField
        fullWidth
        placeholder="Search trainers by name, email or specialization..."
        value={searchValue}
        onChange={(event) => setSearchValue(event.target.value)}
        sx={{
          mb: 4,
          maxWidth: 600,
          backgroundColor: "#FFFFFF",
          "& .MuiOutlinedInput-root": {
            borderRadius: "10px",
            "&.Mui-focused fieldset": {
              borderColor: PRIMARY,
              borderWidth: 1.5,
            },
          },
        }}
      />

      {/* Loading */}
      {loading ? (
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            py: 8,
          }}
        >
          <CircularProgress sx={{ color: PRIMARY }} />
        </Box>
      ) : (
        <>
          {/* Trainer Cards */}
          <Grid container spacing={3}>
            {filteredTrainers.map((trainer) => (
              <Grid item xs={12} sm={6} lg={4} key={trainer.id}>
                <Card
                  sx={{
                    height: "100%",
                    borderRadius: "16px",
                    border: `1px solid ${BORDER}`,
                    backgroundColor: "#FFFFFF",
                    boxShadow: "0 2px 10px rgba(0,0,0,0.02)",
                    transition: "0.3s",
                    overflow: "hidden",
                    "&:hover": {
                      transform: "translateY(-5px)",
                      boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
                      borderColor: "rgba(183,243,74,0.8)",
                    },
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    {/* Edit and Delete */}
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "flex-end",
                        gap: 1,
                        mb: 1,
                      }}
                    >
                      <IconButton
                        aria-label="Edit trainer"
                        onClick={() => handleOpenEdit(trainer)}
                        sx={{
                          color: PRIMARY,
                          backgroundColor: "rgba(183,243,74,0.20)",
                          borderRadius: "10px",
                          "&:hover": {
                            backgroundColor: "rgba(183,243,74,0.45)",
                          },
                        }}
                      >
                        <EditRoundedIcon />
                      </IconButton>

                      <IconButton
                        aria-label="Delete trainer"
                        onClick={() => handleOpenDelete(trainer)}
                        sx={{
                          color: "#DC2626",
                          backgroundColor: "#FEF2F2",
                          borderRadius: "10px",
                          "&:hover": {
                            backgroundColor: "#FEE2E2",
                          },
                        }}
                      >
                        <DeleteRoundedIcon />
                      </IconButton>
                    </Box>

                    {/* Trainer Profile */}
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        textAlign: "center",
                        mb: 3,
                      }}
                    >
                      <Avatar
                        src={trainer.avatar || ""}
                        alt={trainer.name}
                        sx={{
                          width: 100,
                          height: 100,
                          mb: 2,
                          border: `4px solid ${ACCENT}`,
                          backgroundColor: PRIMARY,
                          color: ACCENT,
                          fontSize: 32,
                          fontWeight: 700,
                        }}
                      >
                        {trainer.name?.charAt(0)?.toUpperCase() || "T"}
                      </Avatar>

                      <Typography
                        variant="h6"
                        sx={{
                          fontWeight: 800,
                          color: PRIMARY,
                        }}
                      >
                        {trainer.name}
                      </Typography>

                      <Typography
                        sx={{
                          color: TEXT_SECONDARY,
                          fontSize: 14,
                          mt: 0.5,
                        }}
                      >
                        {trainer.specialization || "Fitness Trainer"}
                      </Typography>

                      <Chip
                        label={trainer.status || "Active"}
                        size="small"
                        sx={{
                          mt: 1.5,
                          fontWeight: 700,
                          backgroundColor:
                            trainer.status === "Inactive"
                              ? "#FEF2F2"
                              : "#DCFCE7",
                          color:
                            trainer.status === "Inactive"
                              ? "#DC2626"
                              : "#15803D",
                        }}
                      />
                    </Box>

                    {/* Trainer Information */}
                    <Stack spacing={2}>
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1.5,
                          p: 1.5,
                          borderRadius: "10px",
                          backgroundColor: BACKGROUND,
                          border: "1px solid #F1F5F9",
                        }}
                      >
                        <EmailRoundedIcon
                          sx={{ color: PRIMARY, flexShrink: 0 }}
                        />

                        <Typography
                          sx={{
                            color: "#475569",
                            fontSize: 13,
                            overflowWrap: "anywhere",
                          }}
                        >
                          {trainer.email || "No email provided"}
                        </Typography>
                      </Box>

                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1.5,
                          p: 1.5,
                          borderRadius: "10px",
                          backgroundColor: BACKGROUND,
                          border: "1px solid #F1F5F9",
                        }}
                      >
                        <CallRoundedIcon
                          sx={{ color: PRIMARY, flexShrink: 0 }}
                        />

                        <Typography
                          sx={{
                            color: "#475569",
                            fontSize: 13,
                            overflowWrap: "anywhere",
                          }}
                        >
                          {trainer.phone || "No phone provided"}
                        </Typography>
                      </Box>
                    </Stack>

                    {/* Contact Buttons */}
                    <Stack direction="row" spacing={1.5}>
                      <Button
                        fullWidth
                        variant="outlined"
                        startIcon={<EmailRoundedIcon />}
                        onClick={() => {
                          if (trainer.email) {
                            window.location.href = `mailto:${trainer.email}`;
                          }
                        }}
                        sx={{
                          borderColor: "#CBD5E1",
                          color: PRIMARY,
                          textTransform: "none",
                          fontWeight: 700,
                          borderRadius: "10px",
                          "&:hover": {
                            borderColor: PRIMARY,
                            backgroundColor: "#F8FAFC",
                          },
                        }}
                      >
                        Email
                      </Button>

                      <Button
                        fullWidth
                        variant="contained"
                        startIcon={<CallRoundedIcon />}
                        onClick={() => {
                          if (trainer.phone) {
                            window.location.href = `tel:${trainer.phone}`;
                          }
                        }}
                        sx={{
                          backgroundColor: PRIMARY,
                          color: ACCENT,
                          textTransform: "none",
                          fontWeight: 700,
                          borderRadius: "10px",
                          boxShadow: "none",
                          "&:hover": {
                            backgroundColor: "#2A2F38",
                            boxShadow: "none",
                          },
                        }}
                      >
                        Call
                      </Button>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          {/* Empty State */}
          {filteredTrainers.length === 0 && (
            <Box
              sx={{
                textAlign: "center",
                py: 8,
                px: 2,
                mt: 2,
                backgroundColor: "#FFFFFF",
                borderRadius: "16px",
                border: "1px dashed #CBD5E1",
              }}
            >
              <FitnessCenterRoundedIcon
                sx={{ fontSize: 55, color: "#94A3B8", mb: 1 }}
              />

              <Typography variant="h6" sx={{ fontWeight: 700, color: PRIMARY }}>
                No trainers found
              </Typography>

              <Typography sx={{ color: TEXT_SECONDARY, mt: 1 }}>
                Try another search or add a new trainer.
              </Typography>

              {!searchValue && (
                <Button
                  variant="contained"
                  startIcon={<AddRoundedIcon />}
                  onClick={handleOpenAdd}
                  sx={{
                    mt: 3,
                    backgroundColor: PRIMARY,
                    color: ACCENT,
                    textTransform: "none",
                    fontWeight: 700,
                    "&:hover": {
                      backgroundColor: "#2A2F38",
                    },
                  }}
                >
                  Add Your First Trainer
                </Button>
              )}
            </Box>
          )}
        </>
      )}

      {/* Add / Edit Trainer Dialog */}
      <Dialog
        open={openModal}
        onClose={handleCloseModal}
        fullWidth
        maxWidth="sm"
        PaperProps={{
          sx: {
            borderRadius: "16px",
          },
        }}
      >
        <DialogTitle
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontWeight: 800,
            color: PRIMARY,
          }}
        >
          {editingTrainer ? "Edit Trainer" : "Register New Trainer"}

          <IconButton onClick={handleCloseModal} disabled={saving}>
            <CloseRoundedIcon />
          </IconButton>
        </DialogTitle>

        <Box component="form" onSubmit={handleAddSubmit}>
          <DialogContent dividers>
            <Stack spacing={2.5} sx={{ pt: 1 }}>
              <TextField
                fullWidth
                required
                label="Full Name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
              />

              <TextField
                fullWidth
                required
                type="email"
                label="Email Address"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
              />

              <TextField
                fullWidth
                required
                label="Phone Number"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
              />

              <TextField
                fullWidth
                required
                label="Specialization"
                name="specialization"
                placeholder="e.g. Personal Training, Yoga"
                value={formData.specialization}
                onChange={handleInputChange}
              />

              <TextField
                fullWidth
                type="number"
                label="Years of Experience"
                name="experience"
                value={formData.experience}
                onChange={handleInputChange}
                slotProps={{
                  htmlInput: {
                    min: 0,
                    step: 1,
                  },
                }}
              />

              <TextField
                fullWidth
                label="Profile Image URL"
                name="avatar"
                value={formData.avatar}
                onChange={handleInputChange}
                placeholder="https://example.com/image.jpg"
              />

              <TextField
                select
                fullWidth
                label="Status"
                name="status"
                value={formData.status}
                onChange={handleInputChange}
              >
                <MenuItem value="Active">Active</MenuItem>
                <MenuItem value="Inactive">Inactive</MenuItem>
              </TextField>
            </Stack>
          </DialogContent>

          <DialogActions sx={{ p: 3 }}>
            <Button
              onClick={handleCloseModal}
              disabled={saving}
              sx={{
                color: TEXT_SECONDARY,
                textTransform: "none",
                fontWeight: 700,
              }}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              variant="contained"
              disabled={saving}
              sx={{
                backgroundColor: PRIMARY,
                color: ACCENT,
                textTransform: "none",
                fontWeight: 700,
                px: 3,
                borderRadius: "10px",
                "&:hover": {
                  backgroundColor: "#2A2F38",
                },
              }}
            >
              {saving
                ? "Saving..."
                : editingTrainer
                  ? "Save Changes"
                  : "Add Trainer"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={openDeleteModal}
        onClose={handleCloseDelete}
        fullWidth
        maxWidth="xs"
        PaperProps={{
          sx: {
            borderRadius: "16px",
            p: 1,
          },
        }}
      >
        <DialogTitle sx={{ fontWeight: 800, color: PRIMARY }}>
          Delete Trainer?
        </DialogTitle>

        <DialogContent>
          <Typography sx={{ color: TEXT_SECONDARY }}>
            Are you sure you want to delete{" "}
            <strong>{trainerToDelete?.name}</strong>? This action cannot be
            undone.
          </Typography>
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={handleCloseDelete}
            disabled={deleting}
            sx={{
              color: TEXT_SECONDARY,
              textTransform: "none",
              fontWeight: 700,
            }}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleConfirmDelete}
            disabled={deleting}
            sx={{
              backgroundColor: "#DC2626",
              color: "#FFFFFF",
              textTransform: "none",
              fontWeight: 700,
              "&:hover": {
                backgroundColor: "#B91C1C",
              },
            }}
          >
            {deleting ? "Deleting..." : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Trainers;
