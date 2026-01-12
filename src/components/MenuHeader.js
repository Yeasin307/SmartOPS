import React from 'react';
import { Link } from 'react-router-dom';
import { Box, Toolbar, Typography, IconButton, Tooltip, Avatar, Menu, MenuItem } from '@mui/material';
import { styled } from '@mui/material/styles';
import MuiAppBar from '@mui/material/AppBar';
import MenuIcon from '@mui/icons-material/Menu';
import logo from "../assets/images/smartops-logo.png";

const AppBar = styled(MuiAppBar, {
    shouldForwardProp: (prop) => prop !== 'open',
})(({ theme, open }) => ({
    zIndex: theme.zIndex.drawer + 1,
    transition: theme.transitions.create(['width', 'margin'], {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.leavingScreen,
    }),
    ...(open && {})
}));

const MenuHeader = ({ open, setOpen, accounts, instance }) => {
    const [anchorElUser, setAnchorElUser] = React.useState(null);

    const handleOpenUserMenu = (event) => {
        setAnchorElUser(event.currentTarget);
    };

    const handleCloseUserMenu = () => {
        setAnchorElUser(null);
    };

    const handleDrawerOpenClose = () => {
        setOpen(!open);
    };

    return (
        <AppBar
            open={open}
            position="fixed"
            sx={{ background: 'linear-gradient(to right, #343a40 240px, #005781 0%)' }}
        >
            <Toolbar>
                <IconButton
                    color="inherit"
                    aria-label="open drawer"
                    onClick={handleDrawerOpenClose}
                    edge="start"
                    sx={{ marginRight: 5 }}
                >
                    <MenuIcon />
                </IconButton>

                <Link to='/'>
                    <img
                        alt="SmartOPS"
                        src={logo}
                        width={100}
                    />
                </Link>

                <Box sx={{ flexGrow: 0, position: 'absolute', right: '32px' }}>
                    <Tooltip title={accounts[0]?.name}>
                        <IconButton
                            onClick={handleOpenUserMenu}
                            sx={{ p: 0 }}
                        >
                            <Avatar
                                alt={accounts[0]?.name[0]}
                                src={" "}
                            />
                        </IconButton>
                    </Tooltip>
                    <Menu
                        id="menu-appbar"
                        sx={{ mt: '45px' }}
                        anchorEl={anchorElUser}
                        anchorOrigin={{
                            vertical: 'top',
                            horizontal: 'right',
                        }}
                        keepMounted
                        transformOrigin={{
                            vertical: 'top',
                            horizontal: 'right',
                        }}
                        open={Boolean(anchorElUser)}
                        onClose={handleCloseUserMenu}
                    >
                        <MenuItem
                            sx={{
                                '&:hover': {
                                    color: 'green'
                                }
                            }}
                        >
                            <Typography
                                onClick={() => {
                                    instance.logoutRedirect({ postLogoutRedirectUri: "/" })
                                        .catch((error) => console.log(error));
                                }}
                                sx={{ px: 4 }}
                                textAlign="center"
                            >
                                Logout
                            </Typography>
                        </MenuItem>
                    </Menu>
                </Box>
            </Toolbar>
        </AppBar>
    );
};

export default MenuHeader;