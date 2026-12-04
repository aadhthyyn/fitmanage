import React from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import {
  Box,
  Typography,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Avatar,
  IconButton,
  Chip,
  Divider,
} from "@mui/material";

import DashboardRoundedIcon from "@mui/icons-material/DashboardRounded";
import PeopleAltRoundedIcon from "@mui/icons-material/PeopleAltRounded";
import CardMembershipRoundedIcon from "@mui/icons-material/CardMembershipRounded";
import SportsGymnasticsRoundedIcon from "@mui/icons-material/SportsGymnasticsRounded";
import EventAvailableRoundedIcon from "@mui/icons-material/EventAvailableRounded";
import AccountCircleRoundedIcon from "@mui/icons-material/AccountCircleRounded";
import FitnessCenterRoundedIcon from "@mui/icons-material/FitnessCenterRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import FiberManualRecordIcon from "@mui/icons-material/FiberManualRecord";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";

import { useGym } from "../context/GymContext";

const NAV_ITEMS = [
  {
    label: "Dashboard",
    path: "/dashboard",
    icon: <DashboardRoundedIcon />,
  },
  {
    label: "Members",
    path: "/members",
    icon: <PeopleAltRoundedIcon />,
    badge: true,
  },
  {
    label: "Memberships",
    path: "/memberships",
    icon: <CardMembershipRoundedIcon />,
  },
  {
    label: "Trainers",
    path: "/trainers",
    icon: <SportsGymnasticsRoundedIcon />,
  },
  {
    label: "Attendance",
    path: "/attendance",
    icon: <EventAvailableRoundedIcon />,
    live: true,
  },
  {
    label: "Profile & Settings",
    path: "/profile",
    icon: <AccountCircleRoundedIcon />,
  },
];

const Sidebar = ({ mobileOpen, onMobileClose }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const { userProfile, logout, members } = useGym();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <Box
      sx={{
        width: 270,
        minWidth: 270,
        height: "100vh",
        minHeight: "100vh",
        overflowY: "auto",
        backgroundColor: "#171A1F",
        color: "#FFFFFF",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        p: 2.5,
        boxSizing: "border-box",
        borderRight: "1px solid rgba(255,255,255,0.08)",

        "& .MuiListItemText-root": {
          display: "block !important",
          flex: "1 1 auto",
          minWidth: 0,
          margin: 0,
          opacity: 1,
          visibility: "visible",
        },

        "& .MuiListItemText-primary": {
          color: "#FFFFFF !important",
          opacity: "1 !important",
          visibility: "visible !important",
          fontSize: "0.9rem",
          whiteSpace: "nowrap",
        },
      }}
    >
      {/* Brand Header */}
      <Box>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            mb: 4,
            px: 1,
            pt: 0.5,
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              cursor: "pointer",
              minWidth: 0,
            }}
            onClick={() => navigate("/dashboard")}
          >
            <Box
              sx={{
                width: 42,
                height: 42,
                flexShrink: 0,
                borderRadius: "12px",
                backgroundColor: "#B7F34A",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 4px 16px rgba(183,243,74,0.3)",
              }}
            >
              <FitnessCenterRoundedIcon
                sx={{ color: "#171A1F", fontSize: 24 }}
              />
            </Box>

            <Box>
              <Typography
                sx={{
                  fontWeight: 800,
                  fontSize: "1.25rem",
                  lineHeight: 1.1,
                  color: "#FFFFFF",
                  whiteSpace: "nowrap",
                }}
              >
                Fit
                <Box component="span" sx={{ color: "#B7F34A" }}>
                  Manage
                </Box>
              </Typography>

              <Typography
                sx={{
                  color: "#CBD5E1",
                  fontSize: "0.68rem",
                  fontWeight: 600,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  mt: 0.4,
                }}
              >
                Gym Cloud OS
              </Typography>
            </Box>
          </Box>

          {onMobileClose && (
            <IconButton
              onClick={onMobileClose}
              sx={{
                display: { xs: "flex", md: "none" },
                color: "#FFFFFF",
              }}
            >
              <CloseRoundedIcon />
            </IconButton>
          )}
        </Box>

        {/* Navigation Heading */}
        <Typography
          sx={{
            px: 1.5,
            mb: 1.5,
            display: "block",
            color: "#94A3B8",
            fontWeight: 700,
            fontSize: "0.7rem",
            textTransform: "uppercase",
            letterSpacing: "0.1em",
          }}
        >
          Main Navigation
        </Typography>

        {/* Navigation Items */}
        <List
          disablePadding
          sx={{
            width: "100%",
            display: "flex",
            flexDirection: "column",
            gap: 0.8,
          }}
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              location.pathname === item.path ||
              (item.path === "/dashboard" && location.pathname === "/");

            return (
              <ListItem
                key={item.path}
                disablePadding
                sx={{ width: "100%", display: "block" }}
              >
                <ListItemButton
                  component={NavLink}
                  to={item.path}
                  onClick={onMobileClose}
                  sx={{
                    width: "100%",
                    minWidth: 0,
                    boxSizing: "border-box",
                    display: "flex",
                    flexDirection: "row",
                    alignItems: "center",
                    flexWrap: "nowrap",
                    gap: 0,
                    borderRadius: "12px",
                    py: 1.25,
                    px: 1.8,
                    color: isActive ? "#B7F34A" : "#FFFFFF",
                    backgroundColor: isActive
                      ? "rgba(183,243,74,0.12)"
                      : "transparent",
                    border: isActive
                      ? "1px solid rgba(183,243,74,0.3)"
                      : "1px solid transparent",
                    transition: "background-color 0.2s ease",

                    "&:hover": {
                      backgroundColor: isActive
                        ? "rgba(183,243,74,0.16)"
                        : "rgba(255,255,255,0.07)",
                    },

                    "&.active": {
                      backgroundColor: "rgba(183,243,74,0.12)",
                      color: "#B7F34A",
                      borderColor: "rgba(183,243,74,0.3)",
                    },

                    "& .MuiListItemIcon-root": {
                      color: isActive ? "#B7F34A" : "#FFFFFF",
                    },

                    "& .MuiListItemText-root": {
                      display: "block !important",
                      flex: "1 1 auto",
                      minWidth: 0,
                      margin: 0,
                      opacity: 1,
                      visibility: "visible",
                    },

                    "& .MuiListItemText-primary": {
                      color: isActive
                        ? "#B7F34A !important"
                        : "#FFFFFF !important",
                      display: "block !important",
                      fontWeight: isActive ? 700 : 500,
                      fontSize: "0.9rem",
                      lineHeight: 1.5,
                      whiteSpace: "nowrap",
                      opacity: "1 !important",
                      visibility: "visible !important",
                    },

                    "&.active .MuiListItemIcon-root": {
                      color: "#B7F34A",
                    },

                    "&.active .MuiListItemText-primary": {
                      color: "#B7F34A !important",
                    },
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: 38,
                      width: 38,
                      flexShrink: 0,
                      color: isActive ? "#B7F34A" : "#FFFFFF",
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>

                  <ListItemText
                    primary={item.label}
                    sx={{
                      display: "block !important",
                      flex: "1 1 auto",
                      minWidth: 0,
                      margin: 0,
                      opacity: 1,
                      visibility: "visible",
                    }}
                  />

                  {item.badge && (
                    <Chip
                      label={members?.length ?? 0}
                      size="small"
                      sx={{
                        ml: 0.5,
                        flexShrink: 0,
                        height: 20,
                        minWidth: 25,
                        fontSize: "0.7rem",
                        fontWeight: 700,
                        backgroundColor: isActive
                          ? "#B7F34A"
                          : "rgba(255,255,255,0.14)",
                        color: isActive ? "#171A1F" : "#FFFFFF",
                        "& .MuiChip-label": {
                          color: "inherit",
                          px: 0.8,
                        },
                      }}
                    />
                  )}

                  {item.live && (
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 0.5,
                        flexShrink: 0,
                        ml: 0.5,
                      }}
                    >
                      <FiberManualRecordIcon
                        sx={{
                          fontSize: 9,
                          color: "#B7F34A",
                          animation: "pulse 1.8s infinite",
                          "@keyframes pulse": {
                            "0%": { opacity: 0.4 },
                            "50%": { opacity: 1 },
                            "100%": { opacity: 0.4 },
                          },
                        }}
                      />

                      <Typography
                        sx={{
                          color: "#FFFFFF",
                          fontSize: "0.65rem",
                          fontWeight: 700,
                          lineHeight: 1,
                        }}
                      >
                        LIVE
                      </Typography>
                    </Box>
                  )}
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>

      {/* Bottom Section */}
      <Box sx={{ mt: 3 }}>
        
        <Divider
          sx={{
            borderColor: "rgba(255,255,255,0.12)",
            mb: 2,
          }}
        />

        {/* User Profile */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
            px: 0.5,
          }}
        >
          <Box
            onClick={() => navigate("/profile")}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              cursor: "pointer",
              flex: 1,
              minWidth: 0,
            }}
          >
            <Avatar
              src={userProfile?.avatar || ""}
              alt={userProfile?.name || "Admin"}
              sx={{
                width: 38,
                height: 38,
                flexShrink: 0,
                border: "2px solid #B7F34A",
                backgroundColor: "#334155",
                color: "#FFFFFF",
              }}
            >
              {!userProfile?.avatar &&
                (userProfile?.name?.charAt(0)?.toUpperCase() || "A")}
            </Avatar>

            <Box sx={{ minWidth: 0, maxWidth: 130 }}>
              <Typography
                sx={{
                  color: "#FFFFFF",
                  fontWeight: 600,
                  fontSize: "0.85rem",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {userProfile?.name || "Admin User"}
              </Typography>

              <Typography
                sx={{
                  color: "#CBD5E1",
                  fontSize: "0.7rem",
                  display: "block",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                Admin / Manager
              </Typography>
            </Box>
          </Box>

          <IconButton
            onClick={handleLogout}
            title="Sign Out"
            sx={{
              color: "#CBD5E1",
              p: 1,
              flexShrink: 0,
              borderRadius: "10px",
              "&:hover": {
                color: "#EF4444",
                backgroundColor: "rgba(239,68,68,0.12)",
              },
            }}
          >
            <LogoutRoundedIcon sx={{ fontSize: 20 }} />
          </IconButton>
        </Box>
      </Box>
    </Box>
  );
};

export default Sidebar;
