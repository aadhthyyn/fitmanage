import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

import {
  Box,
  Typography,
  IconButton,
  Avatar,
  Menu,
  MenuItem,
  Button,
  Divider,
} from "@mui/material";

import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import PersonAddAlt1RoundedIcon from "@mui/icons-material/PersonAddAlt1Rounded";
import SettingsRoundedIcon from "@mui/icons-material/SettingsRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import PersonOutlineRoundedIcon from "@mui/icons-material/PersonOutlineRounded";

import { useGym } from "../context/GymContext";

const PAGE_TITLES = {
  "/": "Gym Dashboard",
  "/dashboard": "Gym Dashboard",
  "/members": "Member Directory",
  "/memberships": "Membership Plans",
  "/trainers": "Trainers & Coaches",
  "/attendance": "Daily Attendance & Check-ins",
  "/profile": "Club & Manager Profile",
};

export const Navbar = ({ onMobileToggle, onOpenAddMember }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const { userProfile, logout } = useGym();

  const [anchorEl, setAnchorEl] = useState(null);

  const handleOpenUserMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseUserMenu = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    handleCloseUserMenu();
    logout();
    navigate("/login");
  };

  const currentTitle = PAGE_TITLES[location.pathname] || "FitManage Pro";

  return (
    <Box
      component="header"
      sx={{
        height: 74,
        px: { xs: 2, sm: 3, md: 4 },
        backgroundColor: "#FFFFFF",
        borderBottom: "1px solid #E6E8EC",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        position: "sticky",
        top: 0,
        zIndex: 1100,
        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.02)",
      }}
    >
      {/* Left: Hamburger and Page Title */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 2,
        }}
      >
        <IconButton
          onClick={onMobileToggle}
          sx={{
            display: { xs: "inline-flex", md: "none" },
            color: "#171A1F",
            backgroundColor: "#F1F5F9",
            borderRadius: "10px",
            p: 1,
            "&:hover": {
              backgroundColor: "#E2E8F0",
            },
          }}
        >
          <MenuRoundedIcon />
        </IconButton>

        <Box>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 800,
              fontSize: { xs: "1.05rem", sm: "1.25rem" },
              color: "#171A1F",
              letterSpacing: "-0.02em",
              lineHeight: 1.2,
            }}
          >
            {currentTitle}
          </Typography>

          <Typography
            variant="caption"
            sx={{
              color: "#64748B",
              fontSize: "0.75rem",
              display: { xs: "none", sm: "block" },
            }}
          >
            {userProfile.gymName} • Live Overview
          </Typography>
        </Box>
      </Box>

      {/* Right Actions */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: { xs: 1, sm: 2 },
        }}
      >
        {/* Quick Add Member Button */}
        {onOpenAddMember && (
          <Button
            variant="contained"
            onClick={onOpenAddMember}
            startIcon={
              <PersonAddAlt1RoundedIcon sx={{ fontSize: "18px !important" }} />
            }
            sx={{
              display: { xs: "none", sm: "inline-flex" },
              backgroundColor: "#B7F34A",
              color: "#171A1F",
              fontWeight: 700,
              fontSize: "0.82rem",
              px: 2,
              py: 0.8,
              borderRadius: "10px",
              boxShadow: "0 4px 12px rgba(183, 243, 74, 0.35)",
              "&:hover": {
                backgroundColor: "#A3E337",
                boxShadow: "0 6px 16px rgba(183, 243, 74, 0.45)",
              },
            }}
          >
            Add Member
          </Button>
        )}

        {/* User Profile Dropdown */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
          }}
        >
          <IconButton
            onClick={handleOpenUserMenu}
            sx={{
              p: 0.3,
              border: "2px solid #E2E8F0",
              borderRadius: "12px",
              transition: "border-color 0.2s",
              "&:hover": {
                borderColor: "#B7F34A",
              },
            }}
          >
            <Avatar
              src={userProfile.avatar}
              alt={userProfile.name}
              sx={{
                width: 36,
                height: 36,
                borderRadius: "10px",
              }}
            />
          </IconButton>

          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleCloseUserMenu}
            PaperProps={{
              sx: {
                mt: 1.5,
                minWidth: 220,
                borderRadius: "14px",
                p: 0.8,
                boxShadow: "0 12px 32px rgba(0,0,0,0.08)",
              },
            }}
          >
            <Box sx={{ px: 1.5, py: 1 }}>
              <Typography
                variant="subtitle2"
                sx={{
                  fontWeight: 700,
                  color: "#171A1F",
                }}
              >
                {userProfile.name}
              </Typography>

              <Typography
                variant="caption"
                sx={{
                  color: "#64748B",
                  display: "block",
                }}
              >
                {userProfile.email}
              </Typography>
            </Box>

            <Divider sx={{ my: 0.5 }} />

            <MenuItem
              onClick={() => {
                handleCloseUserMenu();
                navigate("/profile");
              }}
              sx={{
                borderRadius: "8px",
                py: 1,
              }}
            >
              <PersonOutlineRoundedIcon
                sx={{
                  fontSize: 18,
                  mr: 1.5,
                  color: "#64748B",
                }}
              />
              Profile Details
            </MenuItem>

            <MenuItem
              onClick={() => {
                handleCloseUserMenu();
                navigate("/profile");
              }}
              sx={{
                borderRadius: "8px",
                py: 1,
              }}
            >
              <SettingsRoundedIcon
                sx={{
                  fontSize: 18,
                  mr: 1.5,
                  color: "#64748B",
                }}
              />
              Gym Settings
            </MenuItem>

            <Divider sx={{ my: 0.5 }} />

            <MenuItem
              onClick={handleLogout}
              sx={{
                borderRadius: "8px",
                py: 1,
                color: "#DC2626",
                "&:hover": {
                  backgroundColor: "#FEF2F2",
                },
              }}
            >
              <LogoutRoundedIcon
                sx={{
                  fontSize: 18,
                  mr: 1.5,
                }}
              />
              Sign Out
            </MenuItem>
          </Menu>
        </Box>
      </Box>
    </Box>
  );
};

export default Navbar;
