import * as React from 'react';
import { useMsal } from "@azure/msal-react";
import { Link, Outlet, useHref } from 'react-router-dom';
import { Box, List, Typography, CssBaseline, ListItem, ListItemButton, ListItemIcon, ListItemText, Collapse } from '@mui/material';
import { styled } from '@mui/material/styles';
import MuiDrawer from '@mui/material/Drawer';
import ExpandLess from "@mui/icons-material/ExpandLess";
import ExpandMore from "@mui/icons-material/ExpandMore";
import MenuHeader from './MenuHeader';
import useAuth from '../hooks/useAuth';
import loader from "../assets/images/eclipse.gif";

const drawerWidth = '240px';

const openedMixin = (theme) => ({
    width: drawerWidth,
    transition: theme.transitions.create('width', {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.enteringScreen,
    }),
    overflowX: 'hidden',
});

const closedMixin = (theme) => ({
    transition: theme.transitions.create('width', {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.leavingScreen,
    }),
    overflowX: 'hidden',
    width: `calc(${theme.spacing(7)} + 1px)`,
    [theme.breakpoints.up('sm')]: {
        width: `calc(${theme.spacing(8)} + 1px)`,
    },
});

const DrawerHeader = styled('div')(({ theme }) => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    padding: theme.spacing(0, 1),
    ...theme.mixins.toolbar,
}));

const Drawer = styled(MuiDrawer, { shouldForwardProp: (prop) => prop !== 'open' })(
    ({ theme, open }) => ({
        width: drawerWidth,
        flexShrink: 0,
        whiteSpace: 'nowrap',
        boxSizing: 'border-box',
        ...(open && {
            ...openedMixin(theme),
            '& .MuiDrawer-paper': openedMixin(theme),
        }),
        ...(!open && {
            ...closedMixin(theme),
            '& .MuiDrawer-paper': closedMixin(theme),
        }),
    }),
);

export default function DrawerMenu() {
    const [open, setOpen] = React.useState(false);
    const [openProject, setOpenProject] = React.useState(false);
    const [openTask, setOpenTask] = React.useState(false);
    const [openFeature, setOpenFeature] = React.useState(false);
    const [openCompany, setOpenCompany] = React.useState(false);
    const [openUser, setOpenUser] = React.useState(false);
    const { accounts, instance } = useMsal();
    const { myPermissions, loading } = useAuth();
    const url = useHref();

    const handleProjectOpenClose = () => {
        !open && setOpen(true);
        open ? setOpenProject(!openProject) : setOpenProject(true);
    };

    const handleTaskOpenClose = () => {
        !open && setOpen(true);
        open ? setOpenTask(!openTask) : setOpenTask(true);
    };

    const handleFeatureOpenClose = () => {
        !open && setOpen(true);
        open ? setOpenFeature(!openFeature) : setOpenFeature(true);
    };

    const handleCompanyOpenClose = () => {
        !open && setOpen(true);
        open ? setOpenCompany(!openCompany) : setOpenCompany(true);
    };

    const handleUserOpenClose = () => {
        !open && setOpen(true);
        open ? setOpenUser(!openUser) : setOpenUser(true);
    };

    return (
        <Box>
            {loading ?
                <Box className="vh-100 d-flex justify-content-center align-items-center">
                    <img
                        src={loader}
                        alt="Loading..."
                    />
                </Box>
                :
                <Box sx={{ display: 'flex' }}>
                    <CssBaseline />
                    <MenuHeader
                        open={open}
                        setOpen={setOpen}
                        accounts={accounts}
                        instance={instance}
                    />
                    <Drawer
                        variant="permanent"
                        open={open}
                    >
                        <DrawerHeader />

                        <List
                            component="nav"
                            sx={{ color: '#c2c7d0' }}
                        >
                            <ListItem
                                disablePadding
                                sx={{
                                    display: 'block',
                                    '&:hover': {}
                                }}
                            >
                                <Link
                                    to={open ? "/" : null}
                                    onClick={() => { !open && setOpen(true) }}
                                >
                                    <ListItemButton
                                        sx={{
                                            minHeight: 48,
                                            justifyContent: open ? 'initial' : 'center'
                                        }}
                                    >
                                        <ListItemIcon
                                            sx={{
                                                minWidth: 28,
                                                color: '#c2c7d0',
                                                mr: open ? 1 : 'auto',
                                                justifyContent: 'center',
                                            }}
                                        >
                                            <i className="fas fa-tachometer-alt fa-lg" />
                                        </ListItemIcon>
                                        <ListItemText
                                            primary={
                                                <Typography variant='button'>
                                                    Dashboard
                                                </Typography>
                                            }
                                            sx={{
                                                opacity: open ? 1 : 0,
                                                color: url === "/" ? "green" : '#c2c7d0'
                                            }}
                                        />
                                    </ListItemButton>
                                </Link>
                            </ListItem>
                        </List>

                        {myPermissions?.length > 0 &&
                            <List
                                component="nav"
                                sx={{ color: '#c2c7d0' }}
                                hidden={!myPermissions.some(i => i.module === "Project Management")}
                                subheader={
                                    open ? <ListItem
                                        disablePadding
                                        sx={{
                                            display: 'block',
                                            pointerEvents: 'none'
                                        }}
                                    >
                                        <ListItemButton
                                            sx={{
                                                minHeight: 48,
                                                justifyContent: open ? 'initial' : 'center'
                                            }}
                                        >
                                            <ListItemText
                                                primary={
                                                    <Typography variant='button'>
                                                        PROJECT MANAGEMENT
                                                    </Typography>
                                                }
                                            />
                                        </ListItemButton>
                                    </ListItem> : null
                                }
                            >
                                <ListItem
                                    disablePadding
                                    sx={{
                                        display: 'block',
                                        '&:hover': {}
                                    }}
                                    hidden={!myPermissions.some(i => i.menu === "Project") && !myPermissions.some(i => i.menu === "Project Type")}
                                >
                                    <ListItemButton
                                        sx={{
                                            minHeight: 48,
                                            justifyContent: open ? 'initial' : 'center'
                                        }}
                                        onClick={handleProjectOpenClose}
                                    >
                                        <ListItemIcon
                                            sx={{
                                                minWidth: 28,
                                                color: '#c2c7d0',
                                                mr: open ? 1 : 'auto',
                                                justifyContent: 'center'
                                            }}
                                        >
                                            <i className="fas fa-project-diagram fa-lg" />
                                        </ListItemIcon>
                                        <ListItemText
                                            primary={<Typography variant='button'>
                                                PROJECT
                                            </Typography>
                                            }
                                            sx={{ opacity: open ? 1 : 0 }}
                                        />
                                        {open && (openProject ? <ExpandLess /> : <ExpandMore />)}
                                    </ListItemButton>

                                    <Collapse
                                        in={open && openProject}
                                        timeout="auto"
                                        unmountOnExit
                                    >
                                        <List
                                            component="div"
                                            disablePadding
                                        >
                                            <Link
                                                to="/pm/project/list"
                                                hidden={!myPermissions.some(i => i.menu === "Project")}
                                            >
                                                <ListItemButton
                                                    sx={{
                                                        pl: 4,
                                                        '&:hover': {}
                                                    }}
                                                >
                                                    <ListItemIcon
                                                        sx={{
                                                            minWidth: 28,
                                                            color: '#c2c7d0'
                                                        }}
                                                    >
                                                        <i className="fas fa-folder-open" />
                                                    </ListItemIcon>
                                                    <ListItemText
                                                        primary="All Projects"
                                                        sx={{ color: url === "/pm/project/list" ? "green" : '#c2c7d0' }}
                                                    />
                                                </ListItemButton>
                                            </Link>
                                            <Link
                                                to="/pm/project/types"
                                                hidden={!myPermissions.some(i => i.menu === "Project Type")}
                                            >
                                                <ListItemButton
                                                    sx={{
                                                        pl: 4,
                                                        '&:hover': {}
                                                    }}
                                                >
                                                    <ListItemIcon
                                                        sx={{
                                                            minWidth: 28,
                                                            color: '#c2c7d0'
                                                        }}
                                                    >
                                                        <i className="fas fa-layer-group" />
                                                    </ListItemIcon>
                                                    <ListItemText
                                                        primary="Project Types"
                                                        sx={{ color: url === "/pm/project/types" ? "green" : '#c2c7d0' }}
                                                    />
                                                </ListItemButton>
                                            </Link>
                                        </List>
                                    </Collapse>
                                </ListItem>
                                <ListItem
                                    disablePadding
                                    sx={{
                                        display: 'block',
                                        '&:hover': {}
                                    }}
                                    hidden={!myPermissions.some(i => i.menu === "Task Admin") && !myPermissions.some(i => i.menu === "SLA Admin")}
                                >
                                    <ListItemButton
                                        sx={{
                                            minHeight: 48,
                                            justifyContent: open ? 'initial' : 'center'
                                        }}
                                        onClick={handleTaskOpenClose}
                                    >
                                        <ListItemIcon
                                            sx={{
                                                minWidth: 28,
                                                color: '#c2c7d0',
                                                mr: open ? 1 : 'auto',
                                                justifyContent: 'center',
                                            }}
                                        >
                                            <i className="fas fa-sliders-h fa-lg" />
                                        </ListItemIcon>
                                        <ListItemText
                                            primary={
                                                <Typography variant='button'>
                                                    TASK SETTINGS
                                                </Typography>
                                            }
                                            sx={{ opacity: open ? 1 : 0 }}
                                        />
                                        {open && (openTask ? <ExpandLess /> : <ExpandMore />)}
                                    </ListItemButton>

                                    <Collapse
                                        in={open && openTask}
                                        timeout="auto"
                                        unmountOnExit
                                    >
                                        <List
                                            component="div"
                                            disablePadding
                                        >
                                            <Link
                                                to="/pm/task/admin/list"
                                                hidden={!myPermissions.some(i => i.menu === "Task Admin")}
                                            >
                                                <ListItemButton
                                                    sx={{
                                                        pl: 4,
                                                        '&:hover': {}
                                                    }}
                                                >
                                                    <ListItemIcon
                                                        sx={{
                                                            minWidth: 28,
                                                            color: '#c2c7d0'
                                                        }}
                                                    >
                                                        <i className="fas fa-user-cog" />
                                                    </ListItemIcon>
                                                    <ListItemText
                                                        primary="Project Task Admin"
                                                        sx={{ color: url === "/pm/task/admin/list" ? "green" : '#c2c7d0' }}
                                                    />
                                                </ListItemButton>
                                            </Link>
                                            <Link
                                                to="/pm/task/sla/list"
                                                hidden={!myPermissions.some(i => i.menu === "SLA Admin")}
                                            >
                                                <ListItemButton
                                                    sx={{
                                                        pl: 4,
                                                        '&:hover': {}
                                                    }}
                                                >
                                                    <ListItemIcon
                                                        sx={{
                                                            minWidth: 28,
                                                            color: '#c2c7d0'
                                                        }}
                                                    >
                                                        <i className="fas fa-user-clock" />
                                                    </ListItemIcon>
                                                    <ListItemText
                                                        primary="SLA Task Admin"
                                                        sx={{ color: url === "/pm/task/sla/list" ? "green" : '#c2c7d0' }}
                                                    />
                                                </ListItemButton>
                                            </Link>
                                        </List>
                                    </Collapse>
                                </ListItem>
                                <ListItem
                                    disablePadding
                                    sx={{
                                        display: 'block',
                                        '&:hover': {}
                                    }}
                                    hidden={!myPermissions.some(i => i.menu === "Integration") && !myPermissions.some(i => i.menu === "Hardware")}
                                >
                                    <ListItemButton
                                        sx={{
                                            minHeight: 48,
                                            justifyContent: open ? 'initial' : 'center'
                                        }}
                                        onClick={handleFeatureOpenClose}
                                    >
                                        <ListItemIcon
                                            sx={{
                                                minWidth: 28,
                                                color: '#c2c7d0',
                                                mr: open ? 1 : 'auto',
                                                justifyContent: 'center',
                                            }}
                                        >
                                            <i className="fas fa-puzzle-piece fa-lg" />
                                        </ListItemIcon>
                                        <ListItemText
                                            primary={
                                                <Typography variant='button'>
                                                    Features
                                                </Typography>
                                            }
                                            sx={{ opacity: open ? 1 : 0 }}
                                        />
                                        {open && (openFeature ? <ExpandLess /> : <ExpandMore />)}
                                    </ListItemButton>

                                    <Collapse
                                        in={open && openFeature}
                                        timeout="auto"
                                        unmountOnExit
                                    >
                                        <List
                                            component="div"
                                            disablePadding
                                        >
                                            <Link
                                                to="/pm/features/integrations"
                                                hidden={!myPermissions.some(i => i.menu === "Integration")}
                                            >
                                                <ListItemButton
                                                    sx={{
                                                        pl: 4,
                                                        '&:hover': {}
                                                    }}
                                                >
                                                    <ListItemIcon
                                                        sx={{
                                                            minWidth: 28,
                                                            color: '#c2c7d0'
                                                        }}
                                                    >
                                                        <i className="fas fa-plug" />
                                                    </ListItemIcon>
                                                    <ListItemText
                                                        primary="Integrations"
                                                        sx={{ color: url === "/pm/features/integrations" ? "green" : '#c2c7d0' }}
                                                    />
                                                </ListItemButton>
                                            </Link>
                                            <Link
                                                to="/pm/features/hardware"
                                                hidden={!myPermissions.some(i => i.menu === "Hardware")}
                                            >
                                                <ListItemButton
                                                    sx={{
                                                        pl: 4,
                                                        '&:hover': {}
                                                    }}
                                                >
                                                    <ListItemIcon
                                                        sx={{
                                                            minWidth: 28,
                                                            color: '#c2c7d0'
                                                        }}
                                                    >
                                                        <i className="fas fa-microchip" />
                                                    </ListItemIcon>
                                                    <ListItemText
                                                        primary="Hardware"
                                                        sx={{ color: url === "/pm/features/hardware" ? "green" : '#c2c7d0' }}
                                                    />
                                                </ListItemButton>
                                            </Link>
                                        </List>
                                    </Collapse>
                                </ListItem>
                            </List>
                        }

                        {myPermissions?.length > 0 &&
                            <List
                                component="nav"
                                sx={{ color: '#c2c7d0' }}
                                hidden={!myPermissions.some(i => i.module === "Directory")}
                                subheader={
                                    open ?
                                        <ListItem
                                            disablePadding
                                            sx={{
                                                display: 'block',
                                                pointerEvents: 'none'
                                            }}
                                        >
                                            <ListItemButton
                                                sx={{
                                                    minHeight: 48,
                                                    justifyContent: open ? 'initial' : 'center'
                                                }}
                                            >
                                                <ListItemText
                                                    primary={
                                                        <Typography variant='button'>
                                                            DIRECTORY
                                                        </Typography>
                                                    }
                                                />
                                            </ListItemButton>
                                        </ListItem>
                                        : null
                                }
                            >
                                <ListItem
                                    disablePadding
                                    sx={{
                                        display: 'block',
                                        '&:hover': {}
                                    }}
                                    hidden={!myPermissions.some(i => i.menu === "Company") && !myPermissions.some(i => i.menu === "CompanyType")}
                                >
                                    <ListItemButton
                                        sx={{
                                            minHeight: 48,
                                            justifyContent: open ? 'initial' : 'center'
                                        }}
                                        onClick={handleCompanyOpenClose}
                                    >
                                        <ListItemIcon
                                            sx={{
                                                minWidth: 28,
                                                color: '#c2c7d0',
                                                mr: open ? 1 : 'auto',
                                                justifyContent: 'center',
                                            }}
                                        >
                                            <i className="fas fa-building fa-lg" />
                                        </ListItemIcon>
                                        <ListItemText
                                            primary={
                                                <Typography variant='button'>
                                                    Companies
                                                </Typography>
                                            }
                                            sx={{ opacity: open ? 1 : 0 }}
                                        />
                                        {open && (openCompany ? <ExpandLess /> : <ExpandMore />)}
                                    </ListItemButton>

                                    <Collapse
                                        in={open && openCompany}
                                        timeout="auto"
                                        unmountOnExit
                                    >
                                        <List
                                            component="div"
                                            disablePadding
                                        >
                                            <Link
                                                to="/crm/companies"
                                                hidden={!myPermissions.some(i => i.menu === "Company")}
                                            >
                                                <ListItemButton
                                                    sx={{
                                                        pl: 4,
                                                        '&:hover': {}
                                                    }}
                                                >
                                                    <ListItemIcon
                                                        sx={{
                                                            minWidth: 28,
                                                            color: '#c2c7d0'
                                                        }}
                                                    >
                                                        <i className="fas fa-city" />
                                                    </ListItemIcon>
                                                    <ListItemText
                                                        primary="All Companies"
                                                        sx={{ color: url === "/crm/companies" ? "green" : '#c2c7d0' }}
                                                    />
                                                </ListItemButton>
                                            </Link>
                                            <Link
                                                to="/crm/company/types"
                                                hidden={!myPermissions.some(i => i.menu === "CompanyType")}
                                            >
                                                <ListItemButton
                                                    sx={{
                                                        pl: 4,
                                                        '&:hover': {}
                                                    }}
                                                >
                                                    <ListItemIcon
                                                        sx={{
                                                            minWidth: 28,
                                                            color: '#c2c7d0'
                                                        }}
                                                    >
                                                        <i className="fas fa-sitemap" />
                                                    </ListItemIcon>
                                                    <ListItemText
                                                        primary="Company Types"
                                                        sx={{ color: url === "/crm/company/types" ? "green" : '#c2c7d0' }}
                                                    />
                                                </ListItemButton>
                                            </Link>
                                        </List>
                                    </Collapse>
                                </ListItem>
                                <ListItem
                                    disablePadding
                                    sx={{
                                        display: 'block',
                                        '&:hover': {}
                                    }}
                                    hidden={!myPermissions.some(i => i.menu === "Contacts")}
                                >
                                    <Link
                                        to={open ? "/crm/contacts/list" : null}
                                        onClick={() => { !open && setOpen(true) }}
                                    >
                                        <ListItemButton
                                            sx={{
                                                minHeight: 48,
                                                justifyContent: open ? 'initial' : 'center'
                                            }}
                                        >
                                            <ListItemIcon
                                                sx={{
                                                    minWidth: 28,
                                                    color: '#c2c7d0',
                                                    mr: open ? 1 : 'auto',
                                                    justifyContent: 'center',
                                                }}
                                            >
                                                <i className="fas fa-address-card fa-lg" />
                                            </ListItemIcon>
                                            <ListItemText
                                                primary={
                                                    <Typography variant='button'>
                                                        Contacts
                                                    </Typography>
                                                }
                                                sx={{
                                                    opacity: open ? 1 : 0,
                                                    color: url === "/crm/contacts/list" ? "green" : '#c2c7d0'
                                                }}
                                            />
                                        </ListItemButton>
                                    </Link>
                                </ListItem>
                            </List>
                        }

                        {myPermissions?.length > 0 &&
                            <List
                                component="nav"
                                sx={{ color: '#c2c7d0' }}
                                hidden={!myPermissions.some(i => i.module === "Foundation")}
                                subheader={
                                    open ?
                                        <ListItem
                                            disablePadding
                                            sx={{
                                                display: 'block',
                                                pointerEvents: 'none'
                                            }}
                                        >
                                            <ListItemButton
                                                sx={{
                                                    minHeight: 48,
                                                    justifyContent: open ? 'initial' : 'center'
                                                }}
                                            >
                                                <ListItemText
                                                    primary={
                                                        <Typography variant='button'>
                                                            FOUNDATION
                                                        </Typography>
                                                    }
                                                />
                                            </ListItemButton>
                                        </ListItem>
                                        : null
                                }
                            >
                                <ListItem
                                    disablePadding
                                    sx={{
                                        display: 'block',
                                        '&:hover': {}
                                    }}
                                    hidden={!myPermissions.some(i => i.menu === "User Management")}
                                >
                                    <ListItemButton
                                        sx={{
                                            minHeight: 48,
                                            justifyContent: open ? 'initial' : 'center'
                                        }}
                                        onClick={handleUserOpenClose}
                                    >
                                        <ListItemIcon
                                            sx={{
                                                minWidth: 28,
                                                color: '#c2c7d0',
                                                mr: open ? 1 : 'auto',
                                                justifyContent: 'center',
                                            }}
                                        >
                                            <i className="fas fa-user-cog fa-lg" />
                                        </ListItemIcon>
                                        <ListItemText
                                            primary={
                                                <Typography variant='button'>
                                                    User Management
                                                </Typography>
                                            }
                                            sx={{ opacity: open ? 1 : 0 }}
                                        />
                                        {open && (openUser ? <ExpandLess /> : <ExpandMore />)}
                                    </ListItemButton>

                                    <Collapse
                                        in={open && openUser}
                                        timeout="auto"
                                        unmountOnExit
                                    >
                                        <List
                                            component="div"
                                            disablePadding
                                        >
                                            <Link
                                                to="/foundation/users"
                                            >
                                                <ListItemButton
                                                    sx={{
                                                        pl: 4,
                                                        '&:hover': {}
                                                    }}
                                                >
                                                    <ListItemIcon
                                                        sx={{
                                                            minWidth: 28,
                                                            color: '#c2c7d0'
                                                        }}
                                                    >
                                                        <i className="fas fa-users" />
                                                    </ListItemIcon>
                                                    <ListItemText
                                                        primary="Users"
                                                        sx={{ color: url === "/foundation/users" ? "green" : '#c2c7d0' }}
                                                    />
                                                </ListItemButton>
                                            </Link>
                                            <Link
                                                to="/foundation/roles"
                                            >
                                                <ListItemButton
                                                    sx={{
                                                        pl: 4,
                                                        '&:hover': {}
                                                    }}
                                                >
                                                    <ListItemIcon
                                                        sx={{
                                                            minWidth: 28,
                                                            color: '#c2c7d0'
                                                        }}
                                                    >
                                                        <i className="fas fa-user-shield" />
                                                    </ListItemIcon>
                                                    <ListItemText
                                                        primary="Roles"
                                                        sx={{ color: url === "/foundation/roles" ? "green" : '#c2c7d0' }}
                                                    />
                                                </ListItemButton>
                                            </Link>
                                        </List>
                                    </Collapse>
                                </ListItem>
                                <ListItem
                                    disablePadding
                                    sx={{
                                        display: 'block',
                                        '&:hover': {}
                                    }}
                                >
                                    <Link
                                        to={open ? "/foundation/msloop" : null}
                                        onClick={() => { !open && setOpen(true) }}
                                    >
                                        <ListItemButton
                                            sx={{
                                                minHeight: 48,
                                                justifyContent: open ? 'initial' : 'center'
                                            }}
                                        >
                                            <ListItemIcon
                                                sx={{
                                                    minWidth: 28,
                                                    color: '#c2c7d0',
                                                    mr: open ? 1 : 'auto',
                                                    justifyContent: 'center',
                                                }}
                                            >
                                                <i className="fas fa-redo-alt fa-lg" />
                                            </ListItemIcon>
                                            <ListItemText
                                                primary={
                                                    <Typography variant='button'>
                                                        MS Loop
                                                    </Typography>
                                                }
                                                sx={{
                                                    opacity: open ? 1 : 0,
                                                    color: url === "/foundation/msloop" ? "green" : '#c2c7d0'
                                                }}
                                            />
                                        </ListItemButton>
                                    </Link>
                                </ListItem>
                            </List>
                        }
                    </Drawer>
                    <Box
                        component="main"
                        sx={{ flexGrow: 1, p: 3 }}
                    >
                        <DrawerHeader />
                        <Outlet />
                    </Box>
                </Box >
            }
        </Box>
    );
};