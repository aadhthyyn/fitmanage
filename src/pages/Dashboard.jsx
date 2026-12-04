import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Grid,
  Card,
  Typography,
  Button,
  Avatar,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Stack,
} from "@mui/material";

import PeopleAltRoundedIcon from "@mui/icons-material/PeopleAltRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import AttachMoneyRoundedIcon from "@mui/icons-material/AttachMoneyRounded";
import HowToRegRoundedIcon from "@mui/icons-material/HowToRegRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import AutorenewRoundedIcon from "@mui/icons-material/AutorenewRounded";
import PersonAddAlt1RoundedIcon from "@mui/icons-material/PersonAddAlt1Rounded";
import EventAvailableRoundedIcon from "@mui/icons-material/EventAvailableRounded";

import StatCard from "../components/StatCard";
import MemberForm from "../components/MemberForm";
import { useGym } from "../context/GymContext";

const Dashboard = () => {
  const navigate = useNavigate();

  const { members, attendance, memberships, updateMember, loadingMembers } =
    useGym();

  const [openAddModal, setOpenAddModal] = useState(false);
  const [activeChartTab, setActiveChartTab] = useState("attendance");

  // Get today's local date.
  const todayDate = new Date();

  const today = [
    todayDate.getFullYear(),
    String(todayDate.getMonth() + 1).padStart(2, "0"),
    String(todayDate.getDate()).padStart(2, "0"),
  ].join("-");

  // Total members.
  const totalMembersCount = members.length;

  // Active members.
  const activeMembers = members.filter((member) => member.status === "Active");

  const activeMembersCount = activeMembers.length;

  // Today's attendance records.
  const todayAttendance = attendance.filter(
    (record) =>
      String(record.date || "").slice(0, 10) === today &&
      record.status === "Present",
  );

  // Total check-ins recorded today.
  const todayCheckins = todayAttendance.length;

  // Members currently on the gym floor.
  // Only count members who have checked in and have not checked out.
  const activeOnFloor = todayAttendance.filter(
    (record) =>
      record.checkInTime &&
      record.checkInTime !== "-" &&
      record.checkOutTime === "In Session",
  ).length;

  // Find a membership plan's price.
  const getPlanPrice = (planName) => {
    const plan = memberships.find((item) => item.name === planName);

    return Number(plan?.price) || 0;
  };

  // Support both membership and plan field names.
  const getMemberPlanName = (member) => member.membership || member.plan || "";

  // Estimated monthly revenue from active memberships.
  const monthlyRevenue = activeMembers.reduce(
    (total, member) => total + getPlanPrice(getMemberPlanName(member)),
    0,
  );

  // Format currency in Indian Rupees.
  const formatINR = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

  // Calculate members whose expiry date is within the next 14 days.
  const todayStart = new Date(`${today}T00:00:00`);

  const expiryLimit = new Date(todayStart);
  expiryLimit.setDate(expiryLimit.getDate() + 14);

  const expiringMembers = members.filter((member) => {
    if (!member.expiryDate) return false;

    const expiryDate = new Date(
      `${String(member.expiryDate).slice(0, 10)}T00:00:00`,
    );

    return (
      !Number.isNaN(expiryDate.getTime()) &&
      expiryDate >= todayStart &&
      expiryDate <= expiryLimit &&
      member.status !== "Expired"
    );
  });

  // Renew a member's membership.
  const handleQuickRenew = async (id) => {
    try {
      const newExpiryDate = new Date();
      newExpiryDate.setDate(newExpiryDate.getDate() + 180);

      const formattedExpiryDate = [
        newExpiryDate.getFullYear(),
        String(newExpiryDate.getMonth() + 1).padStart(2, "0"),
        String(newExpiryDate.getDate()).padStart(2, "0"),
      ].join("-");

      await updateMember(id, {
        status: "Active",
        expiryDate: formattedExpiryDate,
      });
    } catch (error) {
      console.error("Failed to renew membership:", error);
    }
  };

  // Attendance totals for the last seven days.
  const weeklyData = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(todayStart);
    date.setDate(date.getDate() - (6 - index));

    const dateString = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0"),
    ].join("-");

    const count = attendance.filter(
      (record) =>
        String(record.date || "").slice(0, 10) === dateString &&
        record.status === "Present",
    ).length;

    return {
      day: date.toLocaleDateString("en-IN", {
        weekday: "short",
      }),
      date: dateString,
      count,
    };
  });

  // Revenue estimates grouped by membership plan.
  const revenueData = memberships.map((plan) => ({
    day: plan.name,
    count: activeMembers
      .filter((member) => getMemberPlanName(member) === plan.name)
      .reduce(
        (total, member) => total + getPlanPrice(getMemberPlanName(member)),
        0,
      ),
  }));

  // Select which graph to display.
  const chartData = activeChartTab === "attendance" ? weeklyData : revenueData;

  const maxChartCount = Math.max(...chartData.map((item) => item.count), 1);

  // Recent registrations.
  const recentMembers = [...members]
    .sort((a, b) => {
      const dateA = new Date(a.joinDate || 0).getTime();
      const dateB = new Date(b.joinDate || 0).getTime();

      return dateB - dateA;
    })
    .slice(0, 5);

  if (loadingMembers) {
    return (
      <Box sx={{ p: 4 }}>
        <Typography>Loading dashboard data...</Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        p: { xs: 2, sm: 3, md: 4 },
        maxWidth: 1600,
        mx: "auto",
      }}
    >
      {/* Top Banner */}
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          alignItems: { xs: "flex-start", md: "center" },
          justifyContent: "space-between",
          gap: 2,
          mb: 4,
        }}
      >
        <Box>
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
              Welcome back, Manager
            </Typography>

            <Chip
              label="Live Sync"
              size="small"
              sx={{
                backgroundColor: "#DCFCE7",
                color: "#15803D",
                fontWeight: 700,
                fontSize: "0.7rem",
                border: "1px solid #BBF7D0",
              }}
            />
          </Box>

          <Typography variant="body2" sx={{ color: "#64748B" }}>
            Here is what is happening across your gym today.
          </Typography>
        </Box>

        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={1.5}
          sx={{ width: { xs: "100%", sm: "auto" } }}
        >
          <Button
            variant="outlined"
            startIcon={<EventAvailableRoundedIcon />}
            onClick={() => navigate("/attendance")}
            sx={{
              borderColor: "#E2E8F0",
              color: "#171A1F",
              py: 1,
              borderRadius: "10px",
              "&:hover": {
                borderColor: "#CBD5E1",
                backgroundColor: "#FFFFFF",
              },
            }}
          >
            Mark Attendance
          </Button>

          <Button
            variant="contained"
            startIcon={<PersonAddAlt1RoundedIcon />}
            onClick={() => setOpenAddModal(true)}
            sx={{
              backgroundColor: "#B7F34A",
              color: "#171A1F",
              fontWeight: 700,
              py: 1,
              px: 2.5,
              borderRadius: "10px",
              "&:hover": {
                backgroundColor: "#A3E337",
              },
            }}
          >
            Add New Member
          </Button>
        </Stack>
      </Box>

      {/* Statistics */}
      <Grid container spacing={2.5} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard
            title="Total Members"
            value={totalMembersCount.toLocaleString("en-IN")}
            subtitle="Registered in system"
            icon={<PeopleAltRoundedIcon sx={{ fontSize: 26 }} />}
            iconBg="rgba(23, 26, 31, 0.08)"
            iconColor="#171A1F"
            accentColor="#171A1F"
          />
        </Grid>

        <Grid item xs={12} sm={6} lg={3}>
          <StatCard
            title="Active Members"
            value={activeMembersCount.toLocaleString("en-IN")}
            subtitle="Currently active memberships"
            icon={<CheckCircleRoundedIcon sx={{ fontSize: 26 }} />}
            iconBg="rgba(183, 243, 74, 0.25)"
            iconColor="#171A1F"
            accentColor="#B7F34A"
          />
        </Grid>

        <Grid item xs={12} sm={6} lg={3}>
          <StatCard
            title="Monthly Revenue"
            value={formatINR(monthlyRevenue)}
            subtitle="Estimated from active plans"
            icon={<AttachMoneyRoundedIcon sx={{ fontSize: 26 }} />}
            iconBg="rgba(34, 197, 94, 0.15)"
            iconColor="#15803D"
            accentColor="#22C55E"
          />
        </Grid>

        <Grid item xs={12} sm={6} lg={3}>
          <StatCard
            title="Today's Check-ins"
            value={todayCheckins.toLocaleString("en-IN")}
            subtitle="Present attendance records today"
            icon={<HowToRegRoundedIcon sx={{ fontSize: 26 }} />}
            iconBg="rgba(59, 130, 246, 0.15)"
            iconColor="#1D4ED8"
            accentColor="#3B82F6"
          />
        </Grid>
      </Grid>

      {/* Chart and Expiring Memberships */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} lg={8}>
          <Card
            sx={{
              p: 3,
              borderRadius: "16px",
              border: "1px solid #E6E8EC",
              boxShadow: "0 2px 10px rgba(0,0,0,0.02)",
              height: "100%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 2,
                mb: 3,
              }}
            >
              <Box>
                <Typography
                  variant="h6"
                  sx={{ fontWeight: 800, color: "#171A1F" }}
                >
                  {activeChartTab === "attendance"
                    ? "Weekly Gym Traffic"
                    : "Estimated Revenue by Plan"}
                </Typography>

                <Typography variant="body2" sx={{ color: "#64748B" }}>
                  {activeChartTab === "attendance"
                    ? "Check-ins recorded during the last seven days"
                    : "Estimated monthly value of active memberships"}
                </Typography>
              </Box>

              <Stack direction="row" spacing={1}>
                <Button
                  size="small"
                  variant={
                    activeChartTab === "attendance" ? "contained" : "outlined"
                  }
                  onClick={() => setActiveChartTab("attendance")}
                  sx={{
                    borderRadius: "8px",
                    backgroundColor:
                      activeChartTab === "attendance"
                        ? "#171A1F"
                        : "transparent",
                    color:
                      activeChartTab === "attendance" ? "#FFFFFF" : "#64748B",
                    borderColor: "#E2E8F0",
                  }}
                >
                  Check-ins
                </Button>

                <Button
                  size="small"
                  variant={
                    activeChartTab === "revenue" ? "contained" : "outlined"
                  }
                  onClick={() => setActiveChartTab("revenue")}
                  sx={{
                    borderRadius: "8px",
                    backgroundColor:
                      activeChartTab === "revenue" ? "#171A1F" : "transparent",
                    color: activeChartTab === "revenue" ? "#FFFFFF" : "#64748B",
                    borderColor: "#E2E8F0",
                  }}
                >
                  Revenue
                </Button>
              </Stack>
            </Box>

            {chartData.length === 0 ? (
              <Box
                sx={{
                  height: 220,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Typography color="text.secondary">
                  No data available.
                </Typography>
              </Box>
            ) : (
              <Box sx={{ pt: 2, pb: 1 }}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "flex-end",
                    justifyContent: "space-between",
                    height: 220,
                    px: { xs: 0, sm: 2 },
                    gap: 1.5,
                  }}
                >
                  {chartData.map((item) => {
                    const barHeight = Math.max(
                      (item.count / maxChartCount) * 180,
                      item.count > 0 ? 8 : 2,
                    );

                    const label =
                      activeChartTab === "revenue"
                        ? formatINR(item.count)
                        : item.count;

                    return (
                      <Box
                        key={item.date || item.day}
                        sx={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          flex: 1,
                          height: "100%",
                          justifyContent: "flex-end",
                          minWidth: 0,
                        }}
                      >
                        <Typography
                          variant="caption"
                          sx={{
                            mb: 0.8,
                            fontWeight: 700,
                            color: "#475569",
                            fontSize: "0.7rem",
                            textAlign: "center",
                            overflowWrap: "anywhere",
                          }}
                        >
                          {label}
                        </Typography>

                        <Box
                          sx={{
                            width: "100%",
                            maxWidth: 42,
                            height: `${barHeight}px`,
                            backgroundColor:
                              item.count > 0 ? "#B7F34A" : "#E2E8F0",
                            borderRadius: "8px 8px 4px 4px",
                            transition: "height 0.3s ease",
                          }}
                        />

                        <Typography
                          variant="caption"
                          sx={{
                            mt: 1.5,
                            color: "#64748B",
                            fontSize: "0.75rem",
                            textAlign: "center",
                            overflowWrap: "anywhere",
                          }}
                        >
                          {item.day}
                        </Typography>
                      </Box>
                    );
                  })}
                </Box>
              </Box>
            )}

            <Box
              sx={{
                mt: 3,
                pt: 2,
                borderTop: "1px solid #F1F5F9",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 1,
              }}
            >
              <Typography variant="caption" sx={{ color: "#64748B" }}>
                {activeChartTab === "attendance"
                  ? `Total check-ins in the displayed week: ${weeklyData.reduce(
                      (total, item) => total + item.count,
                      0,
                    )}`
                  : `Estimated monthly revenue: ${formatINR(monthlyRevenue)}`}
              </Typography>
            </Box>
          </Card>
        </Grid>

        {/* Expiring Memberships */}
        <Grid item xs={12} lg={4}>
          <Card
            sx={{
              p: 3,
              borderRadius: "16px",
              border: "1px solid #E6E8EC",
              boxShadow: "0 2px 10px rgba(0,0,0,0.02)",
              height: "100%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <Box>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  mb: 2,
                  gap: 1,
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                  }}
                >
                  <WarningAmberRoundedIcon sx={{ color: "#EA580C" }} />

                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 800,
                      color: "#171A1F",
                      fontSize: "1.05rem",
                    }}
                  >
                    Expiring Memberships
                  </Typography>
                </Box>

                <Chip
                  label={`${expiringMembers.length} Due`}
                  size="small"
                  sx={{
                    backgroundColor: "#FFEDD5",
                    color: "#C2410C",
                    fontWeight: 700,
                  }}
                />
              </Box>

              <Typography
                variant="body2"
                sx={{
                  color: "#64748B",
                  mb: 2.5,
                  fontSize: "0.85rem",
                }}
              >
                Memberships expiring within the next 14 days.
              </Typography>

              {expiringMembers.length === 0 ? (
                <Typography
                  variant="body2"
                  sx={{
                    py: 3,
                    color: "#64748B",
                    textAlign: "center",
                  }}
                >
                  No memberships expiring soon.
                </Typography>
              ) : (
                <Stack spacing={1.8}>
                  {expiringMembers.map((member) => (
                    <Box
                      key={member.id}
                      sx={{
                        p: 1.5,
                        borderRadius: "12px",
                        backgroundColor: "#F8FAFC",
                        border: "1px solid #E2E8F0",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 1,
                      }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1.5,
                          minWidth: 0,
                        }}
                      >
                        <Avatar
                          src={member.avatar}
                          alt={member.name}
                          sx={{ width: 40, height: 40 }}
                        />

                        <Box sx={{ minWidth: 0 }}>
                          <Typography
                            variant="body2"
                            sx={{ fontWeight: 700, color: "#171A1F" }}
                          >
                            {member.name}
                          </Typography>

                          <Typography
                            variant="caption"
                            sx={{ color: "#EA580C" }}
                          >
                            Expires: {member.expiryDate}
                          </Typography>
                        </Box>
                      </Box>

                      <Button
                        size="small"
                        variant="contained"
                        onClick={() => handleQuickRenew(member.id)}
                        startIcon={<AutorenewRoundedIcon />}
                        sx={{
                          backgroundColor: "#171A1F",
                          color: "#B7F34A",
                          fontWeight: 700,
                          borderRadius: "8px",
                          "&:hover": {
                            backgroundColor: "#2A2F38",
                          },
                        }}
                      >
                        Renew
                      </Button>
                    </Box>
                  ))}
                </Stack>
              )}
            </Box>

            <Button
              fullWidth
              variant="outlined"
              onClick={() => navigate("/members")}
              endIcon={<ArrowForwardRoundedIcon />}
              sx={{
                mt: 3,
                borderColor: "#E2E8F0",
                color: "#171A1F",
                borderRadius: "10px",
                py: 1,
              }}
            >
              View All Members
            </Button>
          </Card>
        </Grid>
      </Grid>

      {/* Recent Registrations */}
      <Card
        sx={{
          borderRadius: "16px",
          border: "1px solid #E6E8EC",
          boxShadow: "0 2px 10px rgba(0,0,0,0.02)",
          p: 3,
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            alignItems: { xs: "flex-start", sm: "center" },
            justifyContent: "space-between",
            gap: 2,
            mb: 2.5,
          }}
        >
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 800, color: "#171A1F" }}>
              Recent Member Registrations
            </Typography>

            <Typography variant="body2" sx={{ color: "#64748B" }}>
              Latest registrations from the backend.
            </Typography>
          </Box>

          <Button
            variant="text"
            onClick={() => navigate("/members")}
            endIcon={<ArrowForwardRoundedIcon />}
            sx={{
              color: "#171A1F",
              fontWeight: 700,
            }}
          >
            Go to Member Directory
          </Button>
        </Box>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Member Profile</TableCell>
                <TableCell>Membership Tier</TableCell>
                <TableCell>Assigned Trainer</TableCell>
                <TableCell>Enrolled Date</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {recentMembers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    No members found in the backend.
                  </TableCell>
                </TableRow>
              ) : (
                recentMembers.map((member) => {
                  const planName = getMemberPlanName(member);

                  return (
                    <TableRow
                      key={member.id}
                      sx={{
                        cursor: "pointer",
                        "&:hover": {
                          backgroundColor: "#F8FAFC",
                        },
                      }}
                      onClick={() => navigate(`/members/${member.id}`)}
                    >
                      <TableCell>
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1.5,
                          }}
                        >
                          <Avatar
                            src={member.avatar}
                            alt={member.name}
                            sx={{
                              width: 42,
                              height: 42,
                              borderRadius: "12px",
                            }}
                          />

                          <Box>
                            <Typography
                              variant="body2"
                              sx={{
                                fontWeight: 700,
                                color: "#171A1F",
                              }}
                            >
                              {member.name}
                            </Typography>

                            <Typography
                              variant="caption"
                              sx={{ color: "#64748B" }}
                            >
                              {member.email} • {member.id}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>

                      <TableCell>
                        <Chip
                          label={planName || "No Plan"}
                          size="small"
                          sx={{
                            backgroundColor:
                              planName === "VIP Black Card"
                                ? "#171A1F"
                                : planName === "Elite Athlete"
                                  ? "#E0F2FE"
                                  : "#F1F5F9",
                            color:
                              planName === "VIP Black Card"
                                ? "#B7F34A"
                                : planName === "Elite Athlete"
                                  ? "#0369A1"
                                  : "#334155",
                            fontWeight: 700,
                          }}
                        />
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2" sx={{ color: "#171A1F" }}>
                          {member.assignedTrainer || "Not assigned"}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2" sx={{ color: "#64748B" }}>
                          {member.joinDate || "-"}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Chip
                          label={member.status || "Unknown"}
                          size="small"
                          sx={{
                            backgroundColor:
                              member.status === "Active"
                                ? "#DCFCE7"
                                : member.status === "Expiring"
                                  ? "#FFEDD5"
                                  : "#FEE2E2",
                            color:
                              member.status === "Active"
                                ? "#15803D"
                                : member.status === "Expiring"
                                  ? "#C2410C"
                                  : "#B91C1C",
                            fontWeight: 700,
                          }}
                        />
                      </TableCell>

                      <TableCell align="right">
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={(event) => {
                            event.stopPropagation();
                            navigate(`/members/${member.id}`);
                          }}
                          sx={{
                            borderColor: "#E2E8F0",
                            color: "#171A1F",
                            borderRadius: "8px",
                          }}
                        >
                          View Profile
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

      <MemberForm open={openAddModal} onClose={() => setOpenAddModal(false)} />
    </Box>
  );
};

export default Dashboard;
