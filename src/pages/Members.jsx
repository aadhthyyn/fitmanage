import { useMemo, useState } from "react";
import {
  Box,
  Typography,
  Button,
  TextField,
  Paper,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableContainer,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
} from "@mui/material";

import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";

import { useGym } from "../context/GymContext";
import MemberForm from "../components/MemberForm";

const Members = () => {
  const { members = [], deleteMember, loadingMembers = false } = useGym();

  const [searchVal, setSearchVal] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [memberToEdit, setMemberToEdit] = useState(null);
  const [memberToDelete, setMemberToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const filteredMembers = useMemo(() => {
    const search = searchVal.toLowerCase().trim();

    return members.filter((member) =>
      [
        member.name,
        member.email,
        member.phone,
        member.membership,
        member.status,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(search)),
    );
  }, [members, searchVal]);

  const handleAdd = () => {
    setMemberToEdit(null);
    setFormOpen(true);
    setError("");
  };

  const handleEdit = (member) => {
    setMemberToEdit(member);
    setFormOpen(true);
    setError("");
  };

  const handleConfirmDelete = async () => {
    if (!memberToDelete) return;

    try {
      setDeleting(true);
      setError("");

      await deleteMember(memberToDelete.id);

      setMemberToDelete(null);
    } catch (error) {
      console.error("Error deleting member:", error);
      setError(
        "Failed to delete member. Check whether JSON Server is running.",
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: { xs: "stretch", sm: "center" },
          flexDirection: { xs: "column", sm: "row" },
          gap: 2,
          mb: 3,
        }}
      >
        <Box>
          <Typography variant="h4" fontWeight={700}>
            Members
          </Typography>

          <Typography color="text.secondary">
            Manage your gym members
          </Typography>
        </Box>

        <Button variant="contained" startIcon={<AddIcon />} onClick={handleAdd}>
          Add Member
        </Button>
      </Box>

      <TextField
        fullWidth
        label="Search Members"
        placeholder="Search by name, email, phone, or membership"
        value={searchVal}
        onChange={(event) => setSearchVal(event.target.value)}
        sx={{ mb: 3 }}
      />

      {error && (
        <Typography color="error" sx={{ mb: 2 }}>
          {error}
        </Typography>
      )}

      <TableContainer component={Paper} elevation={2}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>
                <strong>Name</strong>
              </TableCell>
              <TableCell>
                <strong>Email</strong>
              </TableCell>
              <TableCell>
                <strong>Phone</strong>
              </TableCell>
              <TableCell>
                <strong>Membership</strong>
              </TableCell>
              <TableCell>
                <strong>Expiry Date</strong>
              </TableCell>
              <TableCell>
                <strong>Status</strong>
              </TableCell>
              <TableCell align="center">
                <strong>Actions</strong>
              </TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {loadingMembers ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  <CircularProgress size={28} />
                </TableCell>
              </TableRow>
            ) : filteredMembers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  No members found.
                </TableCell>
              </TableRow>
            ) : (
              filteredMembers.map((member) => (
                <TableRow key={member.id} hover>
                  <TableCell>{member.name}</TableCell>
                  <TableCell>{member.email}</TableCell>
                  <TableCell>{member.phone}</TableCell>
                  <TableCell>{member.membership}</TableCell>
                  <TableCell>{member.expiryDate || "-"}</TableCell>

                  <TableCell>
                    <Chip
                      label={member.status || "Active"}
                      color={member.status === "Expired" ? "error" : "success"}
                      size="small"
                    />
                  </TableCell>

                  <TableCell align="center">
                    <IconButton
                      color="primary"
                      aria-label="Edit member"
                      onClick={() => handleEdit(member)}
                    >
                      <EditIcon />
                    </IconButton>

                    <IconButton
                      color="error"
                      aria-label="Delete member"
                      onClick={() => setMemberToDelete(member)}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <MemberForm
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setMemberToEdit(null);
        }}
        memberToEdit={memberToEdit}
      />

      <Dialog
        open={Boolean(memberToDelete)}
        onClose={() => {
          if (!deleting) {
            setMemberToDelete(null);
          }
        }}
      >
        <DialogTitle>Delete Member?</DialogTitle>

        <DialogContent>
          Are you sure you want to delete{" "}
          <strong>{memberToDelete?.name}</strong>?
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setMemberToDelete(null)} disabled={deleting}>
            Cancel
          </Button>

          <Button
            color="error"
            variant="contained"
            onClick={handleConfirmDelete}
            disabled={deleting}
          >
            {deleting ? "Deleting..." : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Members;
