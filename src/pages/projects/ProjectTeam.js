import { useState, useEffect, useMemo } from "react";
import { toast } from "react-toastify";
import { Box, IconButton, Tooltip } from "@mui/material";
import MaterialReactTable from 'material-react-table';
import Select from "react-select";
import { Delete } from "@mui/icons-material";
import useAuth from "../../hooks/useAuth";
import { hasPermission as valueExist } from "../../utils/permissionsHelper";
import { get, post, del } from '../../utils/httpHelper';
import loader from "../../assets/images/table-loader.gif";
import getUsers from '../../assets/data/users/users.json';
import getRoles from '../../assets/data/roles/roles.json';
import getProjectTeam from '../../assets/data/project/project-team.json';

const ProjectTeam = ({ projectGuid, setTasks }) => {
    const { myPermissions } = useAuth();
    const [projectTeam, setProjectTeam] = useState([]);
    const [roles, setRoles] = useState([]);
    const [users, setUsers] = useState([]);
    const [eligibleUsers, setEligibleUsers] = useState([]);
    const [role, setRole] = useState("");
    const [user, setUser] = useState("");
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [dataLoading, setDataLoading] = useState(false);
    const [deleteID, setDeleteID] = useState(null);

    const notifySuccess = (message) => toast.success(message);

    useEffect(() => {
        let timer;
        (async () => {
            setDataLoading(true);
            // const projectTeamRes = await get(`/api/Project/Team/GetByProject/${projectGuid}`);
            // const usersRes = await get("/api/Users/GetAll");
            // const rolesRes = await get("/api/Role/GetAll");
            setProjectTeam(getProjectTeam.data);
            setUsers(getUsers.data);
            setRoles(getRoles.data);
            timer = setTimeout(() => {
                setDataLoading(false);
            }, 1000);
        })();

        return () => clearTimeout(timer);
    }, [projectGuid]);

    const addedRoles = [];

    projectTeam.forEach(pt => {
        addedRoles.push(pt?.role?.guid);
    });

    const roleOptions = [];

    roles.forEach(role => {
        const obj = {};

        if (valueExist(role.guid, addedRoles)) {
            obj["label"] = role.name;
            obj["value"] = role.guid;
            obj["disabled"] = true;
        } else {
            obj["label"] = role.name;
            obj["value"] = role.guid;
        }
        roleOptions.push(obj);
    });

    const userOptions = [];

    eligibleUsers.forEach(user => {
        const obj = {};

        obj["label"] = user.name;
        obj["value"] = user.guid;

        userOptions.push(obj);
    });

    const setRoleInfo = (value) => {
        setUser("");
        setRole(value);
        setEligibleUsers(users.filter((user) =>
            user?.role?.guid === value.value && user.isActive
        ));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await post("/api/Project/Team/Attach",
                {
                    projectGuid,
                    roleGuid: role.value,
                    userGuid: user.value
                });
            if (res?.success === true) {
                setLoading(false);
                setErrors({});
                setRole("");
                setUser("");
                setProjectTeam([res.data, ...projectTeam]);
                notifySuccess("Added Role Successfully");
                const projectTasksRes = await get(`/api/Task/GetProjectTasks/${projectGuid}`);
                setTasks(projectTasksRes?.data);
            }
        } catch (error) {
            setErrors(error?.response?.data?.errors);
            setLoading(false);
        }
    };

    const handleDelete = async (guid) => {
        setDeleteID(guid);
        try {
            const res = await del(`/api/Project/Team/Delete/${guid}`);
            if (res?.success === true) {
                setDeleteID(null);
                setErrors({});
                notifySuccess("Deleted Successfully");
                const projectTeamRes = await get(`/api/Project/Team/GetByProject/${projectGuid}`);
                setProjectTeam(projectTeamRes?.data);
            }
        } catch (error) {
            setErrors(error?.response?.data?.errors);
            setDeleteID(null);
        } finally {
            const projectTasksRes = await get(`/api/Task/GetProjectTasks/${projectGuid}`);
            setTasks(projectTasksRes?.data);
        }
    };

    const columns = useMemo(
        () => [
            {
                accessorKey: 'role.name',
                header: 'ROLE',
                size: 150,
                Cell: ({ cell }) => (cell.getValue() ?? "Other Member")
            },
            {
                accessorKey: 'user.name',
                header: 'USER',
                size: 150
            },
            {
                accessorKey: 'guid',
                header: 'ACTION',
                size: 150,
                enableColumnActions: false,
                enableColumnFilter: false,
                enableColumnDragging: false,
                Cell: ({ row }) => (
                    <Box sx={{ display: 'flex', gap: '1rem', height: '40px' }}>
                        <Tooltip arrow placement="right" title="Delete">
                            <IconButton
                                hidden={!row.original.role}
                                disabled={row.original.guid === deleteID}
                                color="error"
                                onClick={() => handleDelete(row.original.guid)}
                            >
                                <Delete />
                            </IconButton>
                        </Tooltip>
                    </Box>
                )
            }
            // eslint-disable-next-line react-hooks/exhaustive-deps
        ], [deleteID]);

    return (
        <>
            {dataLoading ?
                <img
                    src={loader}
                    className="center"
                    alt="Loading..."
                />
                :
                <div className="row">

                    <div className="col-md-8">
                        <div className="card-body p-0">

                            {myPermissions.some(i => i.name === "ReadProjectTeam") &&
                                < MaterialReactTable
                                    columns={columns}
                                    data={projectTeam}
                                    enableColumnFilterModes
                                    enableColumnOrdering
                                    enablePinning
                                    enableStickyHeader
                                    enableStickyFooter
                                    getRowId={(row) => row.guid}
                                    muiTableBodyCellProps={{
                                        sx: { paddingY: myPermissions.some(i => i.name === "DeleteProjectTeamMember") ? '0px' : '8px' }
                                    }}
                                    muiTablePaginationProps={{
                                        rowsPerPageOptions: [10, 20, 50, 100]
                                    }}
                                    muiTableContainerProps={{ sx: { maxHeight: '50vh' } }}
                                    initialState={{
                                        density: 'compact',
                                        showColumnFilters: false,
                                        pagination: { pageSize: 10, pageIndex: 0 },
                                        columnVisibility: { guid: myPermissions.some(i => i.name === "DeleteProjectTeamMember") }
                                    }}
                                />}

                        </div>
                    </div>

                    <div
                        className="col-md-4"
                        hidden={!myPermissions.some(i => i.name === "CreateProjectTeamMember")}
                    >
                        <form onSubmit={handleSubmit}>

                            <div className="form-group">
                                <label>Role</label>
                                <Select
                                    name="role"
                                    options={roleOptions}
                                    isOptionDisabled={(option) => option.disabled}
                                    value={role}
                                    onChange={(value) => setRoleInfo(value)}
                                />
                                <span className='font-italic text-danger small'>{errors?.RoleGuid}</span>
                            </div>

                            <div className="form-group">
                                <label>User</label>
                                <Select
                                    name="user"
                                    options={userOptions}
                                    value={user}
                                    onChange={(value) => setUser(value)}
                                />
                                <span className='font-italic text-danger small'>{errors?.UserGuid}</span>
                            </div>

                            <button
                                type="submit"
                                className="btn btn-success btn-block btn-flat"
                                disabled={loading}
                            >
                                {loading && <i className="fas fa-spinner fa-spin"></i>}
                                {loading && <span> Adding</span>}
                                {!loading && <span> Add</span>}
                            </button>

                        </form>
                    </div>
                </div>
            }
        </>
    );
};

export default ProjectTeam;