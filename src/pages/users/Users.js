import { Link } from 'react-router-dom';
import { useState, useEffect, useMemo } from 'react';
import MaterialReactTable from 'material-react-table';
import { Breadcrumbs, ListItemIcon, MenuItem, Typography } from '@mui/material';
import { CheckCircle, Edit } from '@mui/icons-material';
import { useFullPageLoader } from "../../hooks/useFullPageLoader";
import { Button, Modal } from 'react-bootstrap';
import useAuth from '../../hooks/useAuth';
import { put } from '../../utils/httpHelper';
import getUsers from '../../assets/data/users/users.json';
import UserCreate from './UserCreate';
import UserEdit from './UserEdit';

const Users = () => {
    const { myPermissions, setAlert, setAlertMessage, setSeverity, setColor } = useAuth();
    const [users, setUsers] = useState([]);
    const [user, setUser] = useState({});
    const [showCreate, setShowCreate] = useState(false);
    const [showEdit, setShowEdit] = useState(false);
    const [confirmationModalOpen, setConfirmationModalOpen] = useState(false);
    const [loader, showLoader, hideLoader] = useFullPageLoader();

    useEffect(() => {
        let timer;
        (async () => {
            document.title = "Users";
            showLoader();
            // const res = await get("/api/Users/GetAll");
            setUsers(getUsers.data);
            timer = setTimeout(() => {
                hideLoader();
            }, 1000);
        })();

        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const edit = (row) => {
        setUser(row);
        setShowEdit(!showEdit);
    };

    const changeActiveStatus = (row) => {
        setUser(row);
        setConfirmationModalOpen(true);
    }

    const handleChangeActiveStatus = () => {
        put(`/api/Users/${user?.guid}/UpdateStatus`, {})
            .then((res) => {
                if (res?.success === true) {
                    setConfirmationModalOpen(false);
                    setColor("info");
                    setSeverity("success");
                    setAlertMessage("Updated Status Successfully");
                    setAlert(true);
                    const updatedUsers = users.map(us => {
                        if (us.guid === user?.guid) {
                            us.isActive = !us.isActive;
                        }
                        return us;
                    });
                    setUsers(updatedUsers);
                }
            })
    }

    const columns = useMemo(
        () => [
            {
                accessorKey: 'name',
                header: 'NAME',
                size: 150
            },
            {
                accessorKey: 'email',
                header: 'EMAIL',
                enableClickToCopy: true,
                size: 200
            },
            {
                accessorKey: 'designation',
                header: 'DESIGNATION',
                size: 150
            },
            {
                accessorKey: 'role.name',
                header: 'ROLE',
                size: 150
            },
            {
                accessorKey: 'isActive',
                header: 'STATUS',
                size: 100,
                muiTableHeadCellProps: {
                    align: 'center',
                },
                muiTableBodyCellProps: {
                    align: 'center',
                },
                Cell: ({ row }) => (
                    <CheckCircle sx={{ color: row?.original?.isActive === true ? 'green' : 'gray' }} />
                )
            }
        ], []);

    return (
        <div>
            {loader}
            <Breadcrumbs
                aria-label="breadcrumb"
                sx={{
                    color: 'black',
                    backgroundColor: '#d1e0e0',
                    height: '36px',
                    padding: '8px'
                }}
            >
                <Link
                    to="/"
                    style={{ color: 'black', fontWeight: 'bold' }}
                >
                    Home
                </Link>
                <Typography
                    sx={{ color: 'black' }}
                >
                    Foundation
                </Typography>
                <Typography
                    sx={{ color: 'black' }}
                >
                    User Management
                </Typography>
                <Typography
                    sx={{ color: 'black' }}
                >
                    Users
                </Typography>
            </Breadcrumbs>

            <div className="text-right my-2">
                <button
                    className="btn btn-sm btn-primary"
                    onClick={() => setShowCreate(!showCreate)}
                    hidden={!myPermissions.some(i => i.name === "CreateUser")}
                >
                    <i className="fas fa fa-plus"> </i> CREATE NEW
                </button>
            </div>

            {showCreate &&
                <UserCreate
                    showCreate={showCreate}
                    setShowCreate={setShowCreate}
                    users={users}
                    setUsers={setUsers}
                />}

            {showEdit &&
                <UserEdit
                    showEdit={showEdit}
                    setShowEdit={setShowEdit}
                    user={user}
                    users={users}
                    setUsers={setUsers}
                />}

            {myPermissions.some(i => i.name === "ReadUser") &&
                <MaterialReactTable
                    columns={columns}
                    data={users}
                    enableColumnFilterModes
                    enableColumnOrdering
                    enablePinning
                    enableRowActions={myPermissions.some(i => i.name === "UpdateUser")}
                    enableStickyHeader
                    enableStickyFooter
                    positionActionsColumn="last"
                    muiTableContainerProps={{ sx: { maxHeight: '750px' } }}
                    getRowId={(row) => row.guid}
                    muiTablePaginationProps={{
                        rowsPerPageOptions: [10, 20, 50, 100]
                    }}
                    initialState={{
                        showColumnFilters: false,
                        pagination: { pageSize: 100, pageIndex: 0 }
                    }}
                    renderRowActionMenuItems={({ row, closeMenu }) => [
                        <MenuItem
                            key={0}
                            onClick={async () => {
                                await closeMenu();
                                edit(row.original);
                            }}
                            sx={{ m: 0 }}
                        >
                            <ListItemIcon>
                                <Edit sx={{ color: 'blue' }} />
                            </ListItemIcon>
                            Edit User
                        </MenuItem>,
                        <MenuItem
                            key={1}
                            onClick={async () => {
                                await closeMenu();
                                changeActiveStatus(row.original);
                            }}
                            sx={{ m: 0 }}
                        >
                            <ListItemIcon>
                                <CheckCircle sx={{ color: row?.original?.isActive === true ? 'green' : 'gray' }} />
                            </ListItemIcon>
                            Change Status
                        </MenuItem>
                    ]}
                />}

            <Modal
                size="sm"
                show={confirmationModalOpen}
                className="my-5 py-5"
                backdrop='static'
                style={{ zIndex: '1201' }}
            >

                <Modal.Body className="text-center">
                    <Typography variant="h6">Are you sure to {user?.isActive === true ? "Deactivate" : "Activate"}?</Typography>
                    <CheckCircle
                        sx={{ color: user?.isActive === true ? 'gray' : 'green', fontSize: '60px' }}
                    />
                </Modal.Body>

                <Modal.Footer className="border-top-0 center mt-0 pt-0">
                    <Button
                        variant="secondary"
                        style={{ width: '100px' }}
                        onClick={() => setConfirmationModalOpen(false)}
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="primary"
                        style={{ width: '100px' }}
                        onClick={() => handleChangeActiveStatus()}
                    >
                        Yes
                    </Button>
                </Modal.Footer>
            </Modal>

        </div>
    );
}

export default Users;