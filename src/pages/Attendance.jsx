import React, { useState } from "react";

import {
  Box,
  Grid,
  Card,
  Typography,
  TextField,
  Button,
  Avatar,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  MenuItem,
  InputAdornment,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
} from "@mui/material";

import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import EventAvailableRoundedIcon from "@mui/icons-material/EventAvailableRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import CancelRoundedIcon from "@mui/icons-material/CancelRounded";
import HowToRegRoundedIcon from "@mui/icons-material/HowToRegRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";

import StatCard from "../components/StatCard";
import { useGym } from "../context/GymContext";

const ZONES = [
  "Main Gym Floor",
  "CrossFit Box",
  "Studio B (Spin)",
  "Recovery Lounge & Sauna",
  "Executive Free Weights",
];

const getLocalDate = () => {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const Attendance = () => {
  const {
    attendance = [],
    members = [],
    loadingMembers,
    markAttendance,
  } = useGym();

  const [searchMember, setSearchMember] = useState("");
  const [selectedDate, setSelectedDate] = useState(getLocalDate());
  const [statusFilter, setStatusFilter] = useState("All");
  const [zoneFilter, setZoneFilter] = useState("All");

  const [openCheckInModal, setOpenCheckInModal] = useState(false);
  const [selectedMemberId, setSelectedMemberId] = useState("");
  const [selectedZone, setSelectedZone] = useState("Main Gym Floor");

  const today = getLocalDate();

  // Prevent future dates
  const handleDateChange = (event) => {
    const date = event.target.value;

    if (date && date <= getLocalDate()) {
      setSelectedDate(date);
    }
  };

  // Create an attendance row for every member
  const attendanceMembers = members.map((member) => {
    const record = attendance.find(
      (item) =>
        String(item.memberId) === String(member.id) &&
        item.date === selectedDate,
    );

    return {
      id: record?.id ?? `member-${member.id}`,
      memberId: member.id,
      memberName: member.name,
      avatar: member.avatar || "",
      plan: member.membership || "Standard Starter",
      date: selectedDate,
      checkInTime: record?.checkInTime || "-",
      checkOutTime: record?.checkOutTime || "-",
      zone: record?.zone || "-",
      status: record?.status || "Not Marked",
      hasRecord: Boolean(record),
    };
  });

  // Search and filters
  const filteredAttendance = attendanceMembers.filter((record) => {
    const name = String(record.memberName || "").toLowerCase();
    const id = String(record.memberId || "").toLowerCase();
    const search = searchMember.toLowerCase();

    const matchesSearch = name.includes(search) || id.includes(search);

    const matchesStatus =
      statusFilter === "All" || record.status === statusFilter;

    const matchesZone = zoneFilter === "All" || record.zone === zoneFilter;

    return matchesSearch && matchesStatus && matchesZone;
  });

  // Statistics
  const presentCount = attendanceMembers.filter(
    (record) => record.status === "Present",
  ).length;

  const absentCount = attendanceMembers.filter(
    (record) => record.status === "Absent",
  ).length;

  const pendingCount = attendanceMembers.filter(
    (record) => record.status === "Not Marked",
  ).length;

  const floorCapacity = 320;

  const floorOccupancy = Math.min(
    100,
    Math.round((presentCount / floorCapacity) * 100),
  );

  // Mark Present or Absent
  const handleToggleStatus = (record) => {
    // Prevent marking attendance for future dates
    if (selectedDate > getLocalDate()) {
      alert("Future date attendance cannot be marked.");
      return;
    }

    const newStatus = record.status === "Present" ? "Absent" : "Present";

    const zone = record.zone !== "-" ? record.zone : selectedZone;

    const success = markAttendance(
      record.memberId,
      newStatus,
      zone,
      selectedDate,
    );

    if (!success) {
      console.error("Unable to update attendance for member:", record.memberId);
    }
  };

  // Quick check-in
  const handleQuickCheckIn = (event) => {
    event.preventDefault();

    // Prevent marking attendance for future dates
    if (selectedDate > getLocalDate()) {
      alert("Future date attendance cannot be marked.");
      return;
    }

    if (!selectedMemberId) {
      return;
    }

    const success = markAttendance(
      selectedMemberId,
      "Present",
      selectedZone,
      selectedDate,
    );

    if (success) {
      setOpenCheckInModal(false);
      setSelectedMemberId("");
      setSelectedZone("Main Gym Floor");
      setStatusFilter("All");
      setZoneFilter("All");
      setSearchMember("");
    }
  };

  return (
    <Box
      sx={{
        p: { xs: 2, sm: 3, md: 4 },
        maxWidth: 1600,
        mx: "auto",
      }}
    >
      {/* Page Header */}
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          justifyContent: "space-between",
          alignItems: { xs: "flex-start", sm: "center" },
          gap: 2,
          mb: 4,
        }}
      >
        <Box>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 800,
              color: "text.primary",
            }}
          >
            Turnstile & Daily Attendance
          </Typography>

          <Chip
            label={`${presentCount} Present`}
            size="small"
            sx={{
              mt: 1,
              backgroundColor: "#DCFCE7",
              color: "#15803D",
              fontWeight: 700,
            }}
          />

          <Typography
            variant="body2"
            sx={{
              color: "text.secondary",
              mt: 1,
            }}
          >
            Track member attendance and workout zones.
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<HowToRegRoundedIcon />}
          onClick={() => setOpenCheckInModal(true)}
          sx={{
            backgroundColor: "#B7F34A",
            color: "#171A1F",
            fontWeight: 700,
            py: 1.2,
            px: 2.5,
            "&:hover": {
              backgroundColor: "#A3E337",
            },
          }}
        >
          Check-in Member
        </Button>
      </Box>

      {/* Statistics */}
      <Grid container spacing={2} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Present"
            value={presentCount}
            subtitle="Members marked present"
            icon={<CheckCircleRoundedIcon sx={{ fontSize: 26 }} />}
            iconBg="rgba(34,197,94,0.15)"
            iconColor="#15803D"
            trend={`${members.length} members`}
            trendPositive={true}
            trendLabel="registered members"
            accentColor="#22C55E"
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Absent"
            value={absentCount}
            subtitle="Members marked absent"
            icon={<CancelRoundedIcon sx={{ fontSize: 26 }} />}
            iconBg="rgba(239,68,68,0.12)"
            iconColor="#DC2626"
            trend={`${pendingCount} pending`}
            trendPositive={false}
            trendLabel="attendance not marked"
            accentColor="#EF4444"
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Floor Occupancy"
            value={`${floorOccupancy}%`}
            subtitle={`${presentCount} / ${floorCapacity} capacity`}
            icon={<EventAvailableRoundedIcon sx={{ fontSize: 26 }} />}
            iconBg="rgba(183,243,74,0.25)"
            iconColor="#171A1F"
            trend="Current count"
            trendPositive={true}
            trendLabel="based on present members"
            accentColor="#B7F34A"
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Average Workout"
            value="N/A"
            subtitle="Session duration"
            icon={<AccessTimeRoundedIcon sx={{ fontSize: 26 }} />}
            iconBg="rgba(23,26,31,0.08)"
            iconColor="#171A1F"
            trend="Not available"
            trendPositive={true}
            trendLabel="duration data required"
            accentColor="#171A1F"
          />
        </Grid>
      </Grid>

      {/* Search and Filters */}
      <Card
        sx={{
          p: 2.5,
          mb: 3,
          borderRadius: 3,
        }}
      >
        <Stack spacing={2}>
          <TextField
            fullWidth
            size="small"
            placeholder="Search member name or ID..."
            value={searchMember}
            onChange={(event) => setSearchMember(event.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRoundedIcon />
                </InputAdornment>
              ),
            }}
          />

          <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
            <TextField
              fullWidth
              type="date"
              label="Selected Date"
              size="small"
              value={selectedDate}
              max={today}
              onChange={handleDateChange}
              InputLabelProps={{ shrink: true }}
            />

            <TextField
              fullWidth
              select
              label="Attendance Status"
              size="small"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <MenuItem value="All">All Statuses</MenuItem>
              <MenuItem value="Present">Present</MenuItem>
              <MenuItem value="Absent">Absent</MenuItem>
              <MenuItem value="Not Marked">Not Marked</MenuItem>
            </TextField>

            <TextField
              fullWidth
              select
              label="Workout Zone"
              size="small"
              value={zoneFilter}
              onChange={(event) => setZoneFilter(event.target.value)}
            >
              <MenuItem value="All">All Workout Zones</MenuItem>

              {ZONES.map((zone) => (
                <MenuItem key={zone} value={zone}>
                  {zone}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </Stack>
      </Card>

      {/* Attendance Table */}
      <Card
        sx={{
          borderRadius: 3,
          overflow: "hidden",
        }}
      >
        <TableContainer sx={{ overflowX: "auto" }}>
          <Table sx={{ minWidth: 1000 }}>
            <TableHead>
              <TableRow>
                <TableCell>Member Profile</TableCell>
                <TableCell>Membership Tier</TableCell>
                <TableCell>Date</TableCell>
                <TableCell>Check-in Time</TableCell>
                <TableCell>Check-out Time</TableCell>
                <TableCell>Workout Zone</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Quick Action</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {loadingMembers ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 5 }}>
                    <Typography>Loading members...</Typography>
                  </TableCell>
                </TableRow>
              ) : filteredAttendance.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 5 }}>
                    <Typography
                      sx={{
                        fontWeight: 600,
                        color: "text.primary",
                      }}
                    >
                      No members found
                    </Typography>

                    <Typography
                      variant="body2"
                      sx={{
                        color: "text.secondary",
                        mt: 1,
                      }}
                    >
                      Try changing your search or filters.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                filteredAttendance.map((record) => {
                  const isPresent = record.status === "Present";
                  const isAbsent = record.status === "Absent";

                  return (
                    <TableRow key={record.memberId} hover>
                      <TableCell>
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1.5,
                          }}
                        >
                          <Avatar src={record.avatar} alt={record.memberName}>
                            {record.memberName?.charAt(0)}
                          </Avatar>

                          <Box>
                            <Typography sx={{ fontWeight: 700 }}>
                              {record.memberName}
                            </Typography>

                            <Typography
                              variant="caption"
                              sx={{ color: "text.secondary" }}
                            >
                              ID: {record.memberId}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>

                      <TableCell>
                        <Chip label={record.plan} size="small" />
                      </TableCell>

                      <TableCell>{record.date}</TableCell>
                      <TableCell>{record.checkInTime}</TableCell>
                      <TableCell>{record.checkOutTime}</TableCell>
                      <TableCell>{record.zone}</TableCell>

                      <TableCell>
                        <Chip
                          label={record.status}
                          size="small"
                          sx={{
                            backgroundColor: isPresent
                              ? "#DCFCE7"
                              : isAbsent
                                ? "#FEE2E2"
                                : "#F1F5F9",
                            color: isPresent
                              ? "#15803D"
                              : isAbsent
                                ? "#B91C1C"
                                : "#475569",
                            fontWeight: 700,
                          }}
                        />
                      </TableCell>

                      <TableCell align="right">
                        <Button
                          size="small"
                          variant="outlined"
                          disabled={selectedDate > getLocalDate()}
                          onClick={() => handleToggleStatus(record)}
                          sx={{
                            color: isPresent ? "#B91C1C" : "#15803D",
                            borderColor: "#CBD5E1",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {isPresent ? "Mark Absent" : "Mark Present"}
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* Check-in Dialog */}
      <Dialog
        open={openCheckInModal}
        onClose={() => setOpenCheckInModal(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle
          sx={{
            backgroundColor: "#171A1F",
            color: "#FFFFFF",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          Check-in Member
          <IconButton
            onClick={() => setOpenCheckInModal(false)}
            sx={{ color: "#FFFFFF" }}
          >
            <CloseRoundedIcon />
          </IconButton>
        </DialogTitle>

        <Box component="form" onSubmit={handleQuickCheckIn}>
          <DialogContent sx={{ pt: 3 }}>
            <Stack spacing={2.5}>
              <TextField
                select
                fullWidth
                required
                label="Select Member"
                size="small"
                value={selectedMemberId}
                onChange={(event) => setSelectedMemberId(event.target.value)}
              >
                {members
                  .filter((member) => member.status === "Active")
                  .map((member) => (
                    <MenuItem key={member.id} value={member.id}>
                      {member.name} ({member.membership} - ID: {member.id})
                    </MenuItem>
                  ))}
              </TextField>

              <TextField
                select
                fullWidth
                label="Workout Zone"
                size="small"
                value={selectedZone}
                onChange={(event) => setSelectedZone(event.target.value)}
              >
                {ZONES.map((zone) => (
                  <MenuItem key={zone} value={zone}>
                    {zone}
                  </MenuItem>
                ))}
              </TextField>

              <Typography variant="caption" sx={{ color: "text.secondary" }}>
                Attendance date: {selectedDate}
              </Typography>
            </Stack>
          </DialogContent>

          <DialogActions sx={{ p: 2.5 }}>
            <Button onClick={() => setOpenCheckInModal(false)}>Cancel</Button>

            <Button
              type="submit"
              variant="contained"
              disabled={
                !selectedMemberId ||
                loadingMembers ||
                members.length === 0 ||
                selectedDate > getLocalDate()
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
              Confirm Check-in
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Box>
  );
};

export default Attendance;
