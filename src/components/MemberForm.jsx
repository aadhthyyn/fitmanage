import { useEffect, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  MenuItem,
  Stack,
} from "@mui/material";
import { useGym } from "../context/GymContext";

const initialForm = {
  name: "",
  email: "",
  phone: "",
  membership: "Standard Starter",
  joinDate: "",
  expiryDate: "",
  status: "Active",
};

const MemberForm = ({ open, onClose, memberToEdit, onSaved }) => {
  const { addMember, updateMember } = useGym();
  const [formData, setFormData] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (memberToEdit) {
      setFormData({
        ...initialForm,
        ...memberToEdit,
      });
    } else {
      setFormData(initialForm);
    }

    setError("");
  }, [memberToEdit, open]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.phone.trim()
    ) {
      setError("Please fill in the required fields.");
      return;
    }

    try {
      setSaving(true);

      let savedMember;

      if (memberToEdit) {
        savedMember = await updateMember(memberToEdit.id, formData);
      } else {
        savedMember = await addMember(formData);
      }

      if (onSaved) {
        onSaved(savedMember);
      }

      onClose();
    } catch (err) {
      console.error("Failed to save member:", err);
      setError("Could not save member. Check whether JSON Server is running.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {memberToEdit ? "Edit Member" : "Add New Member"}
      </DialogTitle>

      <form onSubmit={handleSubmit}>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Full Name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              fullWidth
            />

            <TextField
              label="Email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              required
              fullWidth
            />

            <TextField
              label="Phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              required
              fullWidth
            />

            <TextField
              select
              label="Membership"
              name="membership"
              value={formData.membership}
              onChange={handleChange}
              fullWidth
            >
              <MenuItem value="Standard Starter">Standard Starter</MenuItem>
              <MenuItem value="Pro Fitness">Pro Fitness</MenuItem>
              <MenuItem value="Elite Athlete">Elite Athlete</MenuItem>
              <MenuItem value="VIP Black Card">VIP Black Card</MenuItem>
            </TextField>

            <TextField
              label="Join Date"
              name="joinDate"
              type="date"
              value={formData.joinDate}
              onChange={handleChange}
              slotProps={{ inputLabel: { shrink: true } }}
              fullWidth
            />

            <TextField
              label="Expiry Date"
              name="expiryDate"
              type="date"
              value={formData.expiryDate}
              onChange={handleChange}
              slotProps={{ inputLabel: { shrink: true } }}
              fullWidth
            />

            <TextField
              select
              label="Status"
              name="status"
              value={formData.status}
              onChange={handleChange}
              fullWidth
            >
              <MenuItem value="Active">Active</MenuItem>
              <MenuItem value="Expired">Expired</MenuItem>
            </TextField>

            {error && <p style={{ color: "red", margin: 0 }}>{error}</p>}
          </Stack>
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button onClick={onClose} disabled={saving}>
            Cancel
          </Button>

          <Button type="submit" variant="contained" disabled={saving}>
            {saving
              ? "Saving..."
              : memberToEdit
                ? "Update Member"
                : "Add Member"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default MemberForm;
