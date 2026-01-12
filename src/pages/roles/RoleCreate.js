import { useState } from "react";
import { FormControlLabel, Checkbox, Box } from '@mui/material';
import { post } from "../../utils/httpHelper";
import useAuth from "../../hooks/useAuth";

const RoleCreate = ({
    roles,
    setRoles,
    selectedPermissions,
    company,
    companyType,
    contacts,
    project,
    projectType,
    task,
    taskAdmin,
    sla,
    slaAdmin,
    hardware,
    integration,
    projectFeatures,
    projectContacts,
    taskWorkflow,
    userManagement,
    externalStakeholders,
    projectTeam
}) => {
    const [role, setRole] = useState("");
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const { setAlert, setAlertMessage, setSeverity, setColor } = useAuth();

    const [companyChecked, setCompanyChecked] = useState(Array(company.length).fill(false));

    const [companyTypeChecked, setCompanyTypeChecked] = useState(Array(companyType.length).fill(false));

    const [contactsChecked, setContactsChecked] = useState(Array(contacts.length).fill(false));

    const [projectChecked, setProjectChecked] = useState(Array(project.length).fill(false));

    const [projectTypeChecked, setProjectTypeChecked] = useState(Array(projectType.length).fill(false));

    const [taskChecked, setTaskChecked] = useState(Array(task.length).fill(false));

    const [taskAdminChecked, setTaskAdminChecked] = useState(Array(taskAdmin.length).fill(false));

    const [slaChecked, setSlaChecked] = useState(Array(sla.length).fill(false));

    const [slaAdminChecked, setSlaAdminChecked] = useState(Array(slaAdmin.length).fill(false));

    const [hardwareChecked, setHardwareChecked] = useState(Array(hardware.length).fill(false));

    const [integrationChecked, setIntegrationChecked] = useState(Array(integration.length).fill(false));

    const [projectFeaturesChecked, setProjectFeaturesChecked] = useState(Array(projectFeatures.length).fill(false));

    const [projectContactsChecked, setProjectContactsChecked] = useState(Array(projectContacts.length).fill(false));

    const [taskWorkflowChecked, setTaskWorkflowChecked] = useState(Array(taskWorkflow.length).fill(false));

    const [userManagementChecked, setUserManagementChecked] = useState(Array(userManagement.length).fill(false));

    const [externalStakeholdersChecked, setExternalStakeholdersChecked] = useState(Array(externalStakeholders.length).fill(false));

    const [projectTeamChecked, setProjectTeamChecked] = useState(Array(projectTeam.length).fill(false));

    const checkChecked = (array) => {
        return array.length ? array.every(Boolean) : false;
    }

    const checkIndeterminate = (array) => {
        return array.length ? array.some(Boolean) && !array.every(Boolean) : false;
    }

    const handleChangeSingle = (e, index, array, setArray) => {
        const newArr = array;
        newArr[index] = e.target.checked;
        setArray([...newArr]);
    }

    const handleChangeAll = (e, array, setArray) => {
        const newArr = array;
        for (let i = 0; i < newArr.length; i++) {
            newArr[i] = e.target.checked;
        }
        setArray([...newArr]);
    }

    const handleCheckedSingle = (e) => {
        const isChecked = e.checked;
        if (isChecked) {
            selectedPermissions.push(e.value);
        } else {
            const index = selectedPermissions.indexOf(e.value);
            if (index > -1) {
                selectedPermissions.splice(index, 1);
            }
        }
    };

    const handleCheckedAll = (e, array) => {
        const isChecked = e.checked;
        if (isChecked) {
            array.forEach(arr => {
                if (!selectedPermissions.includes(arr.guid)) {
                    selectedPermissions.push(arr.guid);
                }
            })
        } else {
            array.forEach(arr => {
                const index = selectedPermissions.indexOf(arr.guid);
                if (index > -1) {
                    selectedPermissions.splice(index, 1);
                }
            })
        }
    }

    const create = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await post("/api/Role/Create",
                {
                    name: role,
                    description: "",
                    permissionsGuids: selectedPermissions
                });

            if (res?.success === true) {
                setLoading(false);
                setErrors({});
                e.target.reset();
                setRole("");
                selectedPermissions = [];
                setCompanyChecked(Array(company.length).fill(false));
                setCompanyTypeChecked(Array(companyType.length).fill(false));
                setContactsChecked(Array(contacts.length).fill(false));
                setProjectChecked(Array(project.length).fill(false));
                setProjectTypeChecked(Array(projectType.length).fill(false));
                setTaskChecked(Array(task.length).fill(false));
                setTaskAdminChecked(Array(taskAdmin.length).fill(false));
                setSlaChecked(Array(sla.length).fill(false));
                setSlaAdminChecked(Array(slaAdmin.length).fill(false));
                setHardwareChecked(Array(hardware.length).fill(false));
                setIntegrationChecked(Array(integration.length).fill(false));
                setProjectFeaturesChecked(Array(projectFeatures.length).fill(false));
                setProjectContactsChecked(Array(projectContacts.length).fill(false));
                setTaskWorkflowChecked(Array(taskWorkflow.length).fill(false));
                setUserManagementChecked(Array(userManagement.length).fill(false));
                setExternalStakeholdersChecked(Array(externalStakeholders.length).fill(false));
                setProjectTeamChecked(Array(projectTeam.length).fill(false));
                setRoles([res.data, ...roles]);
                setColor("info");
                setSeverity("success");
                setAlertMessage("Created Role Successfully");
                setAlert(true);
            }
        } catch (error) {
            setErrors(error?.response?.data?.errors);
            setLoading(false);
        }
    };

    return (
        <form
            className="card-body row"
            onSubmit={create}
        >

            <div className="offset-3 col-6">
                <div className="input-group input-group">
                    <input
                        required
                        type="text"
                        className="form-control"
                        placeholder="Role Name"
                        onChange={(e) => setRole(e.target.value)}
                    />
                    <span className="input-group-append">
                        <button
                            type="submit"
                            className="btn btn-primary btn-block btn-flat"
                            disabled={loading}
                        >
                            {loading && (<i className="fas fa-spinner fa-spin"></i>)}
                            {loading && <span> Creating</span>}
                            {!loading && <span> Create</span>}
                        </button>
                    </span>
                </div>
                <span className='font-italic text-danger small'>{errors?.Name}</span>
                <span className='font-italic text-danger small'>{errors?.Description}</span>
                <span className='font-italic text-danger small'>{errors?.PermissionsGuids}</span>
            </div>

            <br /><br />

            <table className="col-12">

                <tr>
                    <td colSpan={3} className="text-center">
                        <h4 className="py-3">CRM</h4>
                    </td>
                </tr>

                <tr className="row">

                    <td className="col-3">
                        <div>
                            <FormControlLabel
                                label={<b>COMPANIES</b>}
                                control={
                                    <Checkbox
                                        size="small"
                                        color="success"
                                        checked={checkChecked(companyChecked)}
                                        indeterminate={checkIndeterminate(companyChecked)}
                                        onChange={(e) => {
                                            handleChangeAll(e, companyChecked, setCompanyChecked);
                                            handleCheckedAll(e.target, company);
                                        }}
                                    />
                                }
                            />
                            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                {company.map((cp, index) =>
                                    <FormControlLabel
                                        key={cp.guid}
                                        label={cp.description}
                                        control={
                                            <Checkbox
                                                size="small"
                                                checked={companyChecked[index]}
                                                value={cp.guid}
                                                onChange={(e) => {
                                                    handleChangeSingle(e, index, companyChecked, setCompanyChecked);
                                                    handleCheckedSingle(e.target);
                                                }}
                                            />
                                        }
                                    />
                                )}
                            </Box>
                        </div>
                    </td>

                    <td className="col-3">
                        <div>
                            <FormControlLabel
                                label={<b>COMPANY TYPES</b>}
                                control={
                                    <Checkbox
                                        size="small"
                                        color="success"
                                        checked={checkChecked(companyTypeChecked)}
                                        indeterminate={checkIndeterminate(companyTypeChecked)}
                                        onChange={(e) => {
                                            handleChangeAll(e, companyTypeChecked, setCompanyTypeChecked);
                                            handleCheckedAll(e.target, companyType);
                                        }}
                                    />
                                }
                            />
                            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                {companyType.map((cpType, index) =>
                                    <FormControlLabel
                                        key={cpType.guid}
                                        label={cpType.description}
                                        control={
                                            <Checkbox
                                                size="small"
                                                checked={companyTypeChecked[index]}
                                                value={cpType.guid}
                                                onChange={(e) => {
                                                    handleChangeSingle(e, index, companyTypeChecked, setCompanyTypeChecked);
                                                    handleCheckedSingle(e.target);
                                                }}
                                            />
                                        }
                                    />
                                )}
                            </Box>
                        </div>
                    </td>

                    <td className="col-3">
                        <div>
                            <FormControlLabel
                                label={<b>CONTACTS</b>}
                                control={
                                    <Checkbox
                                        size="small"
                                        color="success"
                                        checked={checkChecked(contactsChecked)}
                                        indeterminate={checkIndeterminate(contactsChecked)}
                                        onChange={(e) => {
                                            handleChangeAll(e, contactsChecked, setContactsChecked);
                                            handleCheckedAll(e.target, contacts);
                                        }}
                                    />
                                }
                            />
                            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                {contacts.map((contact, index) =>
                                    <FormControlLabel
                                        key={contact.guid}
                                        label={contact.description}
                                        control={
                                            <Checkbox
                                                size="small"
                                                checked={contactsChecked[index]}
                                                value={contact.guid}
                                                onChange={(e) => {
                                                    handleChangeSingle(e, index, contactsChecked, setContactsChecked);
                                                    handleCheckedSingle(e.target);
                                                }}
                                            />
                                        }
                                    />
                                )}
                            </Box>
                        </div>
                    </td>

                </tr>

                <hr />

                <tr>
                    <td colSpan={3} className="text-center">
                        <h4 className="py-3">PROJECT MANAGEMENT</h4>
                    </td>
                </tr>

                <tr className="row">

                    <td className="col-3">
                        <div>
                            <FormControlLabel
                                label={<b>PROJECTS</b>}
                                control={
                                    <Checkbox
                                        size="small"
                                        color="success"
                                        checked={checkChecked(projectChecked)}
                                        indeterminate={checkIndeterminate(projectChecked)}
                                        onChange={(e) => {
                                            handleChangeAll(e, projectChecked, setProjectChecked);
                                            handleCheckedAll(e.target, project);
                                        }}
                                    />
                                }
                            />
                            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                {project.map((pj, index) =>
                                    <FormControlLabel
                                        key={pj.guid}
                                        label={pj.description}
                                        control={
                                            <Checkbox
                                                size="small"
                                                checked={projectChecked[index]}
                                                value={pj.guid}
                                                onChange={(e) => {
                                                    handleChangeSingle(e, index, projectChecked, setProjectChecked);
                                                    handleCheckedSingle(e.target);
                                                }}
                                            />
                                        }
                                    />
                                )}
                            </Box>
                        </div>
                    </td>

                    <td className="col-3">
                        <div>
                            <FormControlLabel
                                label={<b>PROJECT TYPES</b>}
                                control={
                                    <Checkbox
                                        size="small"
                                        color="success"
                                        checked={checkChecked(projectTypeChecked)}
                                        indeterminate={checkIndeterminate(projectTypeChecked)}
                                        onChange={(e) => {
                                            handleChangeAll(e, projectTypeChecked, setProjectTypeChecked);
                                            handleCheckedAll(e.target, projectType);
                                        }}
                                    />
                                }
                            />
                            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                {projectType.map((pType, index) =>
                                    <FormControlLabel
                                        key={pType.guid}
                                        label={pType.description}
                                        control={
                                            <Checkbox
                                                size="small"
                                                checked={projectTypeChecked[index]}
                                                value={pType.guid}
                                                onChange={(e) => {
                                                    handleChangeSingle(e, index, projectTypeChecked, setProjectTypeChecked);
                                                    handleCheckedSingle(e.target);
                                                }}
                                            />
                                        }
                                    />
                                )}
                            </Box>
                        </div>
                    </td>

                    <td className="col-3">
                        <div>
                            <FormControlLabel
                                label={<b>TASK</b>}
                                control={
                                    <Checkbox
                                        size="small"
                                        color="success"
                                        checked={checkChecked(taskChecked)}
                                        indeterminate={checkIndeterminate(taskChecked)}
                                        onChange={(e) => {
                                            handleChangeAll(e, taskChecked, setTaskChecked);
                                            handleCheckedAll(e.target, task);
                                        }}
                                    />
                                }
                            />
                            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                {task.map((tsk, index) =>
                                    <FormControlLabel
                                        key={tsk.guid}
                                        label={tsk.description}
                                        control={
                                            <Checkbox
                                                size="small"
                                                checked={taskChecked[index]}
                                                value={tsk.guid}
                                                onChange={(e) => {
                                                    handleChangeSingle(e, index, taskChecked, setTaskChecked);
                                                    handleCheckedSingle(e.target);
                                                }}
                                            />
                                        }
                                    />
                                )}
                            </Box>
                        </div>
                    </td>

                    <td className="col-3">
                        <div>
                            <FormControlLabel
                                label={<b>TASK ADMIN</b>}
                                control={
                                    <Checkbox
                                        size="small"
                                        color="success"
                                        checked={checkChecked(taskAdminChecked)}
                                        indeterminate={checkIndeterminate(taskAdminChecked)}
                                        onChange={(e) => {
                                            handleChangeAll(e, taskAdminChecked, setTaskAdminChecked);
                                            handleCheckedAll(e.target, taskAdmin);
                                        }}
                                    />
                                }
                            />
                            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                {taskAdmin.map((tskAdmin, index) =>
                                    <FormControlLabel
                                        key={tskAdmin.guid}
                                        label={tskAdmin.description}
                                        control={
                                            <Checkbox
                                                size="small"
                                                checked={taskAdminChecked[index]}
                                                value={tskAdmin.guid}
                                                onChange={(e) => {
                                                    handleChangeSingle(e, index, taskAdminChecked, setTaskAdminChecked);
                                                    handleCheckedSingle(e.target);
                                                }}
                                            />
                                        }
                                    />
                                )}
                            </Box>
                        </div>
                    </td>

                    <td className="col-3 pt-3">
                        <div>
                            <FormControlLabel
                                label={<b>SLA</b>}
                                control={
                                    <Checkbox
                                        size="small"
                                        color="success"
                                        checked={checkChecked(slaChecked)}
                                        indeterminate={checkIndeterminate(slaChecked)}
                                        onChange={(e) => {
                                            handleChangeAll(e, slaChecked, setSlaChecked);
                                            handleCheckedAll(e.target, sla);
                                        }}
                                    />
                                }
                            />
                            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                {sla.map((sl, index) =>
                                    <FormControlLabel
                                        key={sl.guid}
                                        label={sl.description}
                                        control={
                                            <Checkbox
                                                size="small"
                                                checked={slaChecked[index]}
                                                value={sl.guid}
                                                onChange={(e) => {
                                                    handleChangeSingle(e, index, slaChecked, setSlaChecked);
                                                    handleCheckedSingle(e.target);
                                                }}
                                            />
                                        }
                                    />
                                )}
                            </Box>
                        </div>
                    </td>

                    <td className="col-3 pt-3">
                        <div>
                            <FormControlLabel
                                label={<b>SLA ADMIN</b>}
                                control={
                                    <Checkbox
                                        size="small"
                                        color="success"
                                        checked={checkChecked(slaAdminChecked)}
                                        indeterminate={checkIndeterminate(slaAdminChecked)}
                                        onChange={(e) => {
                                            handleChangeAll(e, slaAdminChecked, setSlaAdminChecked);
                                            handleCheckedAll(e.target, slaAdmin);
                                        }}
                                    />
                                }
                            />
                            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                {slaAdmin.map((slAdmin, index) =>
                                    <FormControlLabel
                                        key={slAdmin.guid}
                                        label={slAdmin.description}
                                        control={
                                            <Checkbox
                                                size="small"
                                                checked={slaAdminChecked[index]}
                                                value={slAdmin.guid}
                                                onChange={(e) => {
                                                    handleChangeSingle(e, index, slaAdminChecked, setSlaAdminChecked);
                                                    handleCheckedSingle(e.target);
                                                }}
                                            />
                                        }
                                    />
                                )}
                            </Box>
                        </div>
                    </td>

                    <td className="col-3 pt-3">
                        <div>
                            <FormControlLabel
                                label={<b>HARDWARES</b>}
                                control={
                                    <Checkbox
                                        size="small"
                                        color="success"
                                        checked={checkChecked(hardwareChecked)}
                                        indeterminate={checkIndeterminate(hardwareChecked)}
                                        onChange={(e) => {
                                            handleChangeAll(e, hardwareChecked, setHardwareChecked);
                                            handleCheckedAll(e.target, hardware);
                                        }}
                                    />
                                }
                            />
                            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                {hardware.map((hw, index) =>
                                    <FormControlLabel
                                        key={hw.guid}
                                        label={hw.description}
                                        control={
                                            <Checkbox
                                                size="small"
                                                checked={hardwareChecked[index]}
                                                value={hw.guid}
                                                onChange={(e) => {
                                                    handleChangeSingle(e, index, hardwareChecked, setHardwareChecked);
                                                    handleCheckedSingle(e.target);
                                                }}
                                            />
                                        }
                                    />
                                )}
                            </Box>
                        </div>
                    </td>

                    <td className="col-3 pt-3">
                        <div>
                            <FormControlLabel
                                label={<b>INTEGRATIONS</b>}
                                control={
                                    <Checkbox
                                        size="small"
                                        color="success"
                                        checked={checkChecked(integrationChecked)}
                                        indeterminate={checkIndeterminate(integrationChecked)}
                                        onChange={(e) => {
                                            handleChangeAll(e, integrationChecked, setIntegrationChecked);
                                            handleCheckedAll(e.target, integration);
                                        }}
                                    />
                                }
                            />
                            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                {integration.map((int, index) =>
                                    <FormControlLabel
                                        key={int.guid}
                                        label={int.description}
                                        control={
                                            <Checkbox
                                                size="small"
                                                checked={integrationChecked[index]}
                                                value={int.guid}
                                                onChange={(e) => {
                                                    handleChangeSingle(e, index, integrationChecked, setIntegrationChecked);
                                                    handleCheckedSingle(e.target);
                                                }}
                                            />
                                        }
                                    />
                                )}
                            </Box>
                        </div>
                    </td>

                    <td className="col-3 pt-3">
                        <div>
                            <FormControlLabel
                                label={<b>PROJECT FEATURES</b>}
                                control={
                                    <Checkbox
                                        size="small"
                                        color="success"
                                        checked={checkChecked(projectFeaturesChecked)}
                                        indeterminate={checkIndeterminate(projectFeaturesChecked)}
                                        onChange={(e) => {
                                            handleChangeAll(e, projectFeaturesChecked, setProjectFeaturesChecked);
                                            handleCheckedAll(e.target, projectFeatures);
                                        }}
                                    />
                                }
                            />
                            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                {projectFeatures.map((pFeature, index) =>
                                    <FormControlLabel
                                        key={pFeature.guid}
                                        label={pFeature.description}
                                        control={
                                            <Checkbox
                                                size="small"
                                                checked={projectFeaturesChecked[index]}
                                                value={pFeature.guid}
                                                onChange={(e) => {
                                                    handleChangeSingle(e, index, projectFeaturesChecked, setProjectFeaturesChecked);
                                                    handleCheckedSingle(e.target);
                                                }}
                                            />
                                        }
                                    />
                                )}
                            </Box>
                        </div>
                    </td>

                    <td className="col-3 pt-3">
                        <div>
                            <FormControlLabel
                                label={<b>PROJECT CONTACTS</b>}
                                control={
                                    <Checkbox
                                        size="small"
                                        color="success"
                                        checked={checkChecked(projectContactsChecked)}
                                        indeterminate={checkIndeterminate(projectContactsChecked)}
                                        onChange={(e) => {
                                            handleChangeAll(e, projectContactsChecked, setProjectContactsChecked);
                                            handleCheckedAll(e.target, projectContacts);
                                        }}
                                    />
                                }
                            />
                            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                {projectContacts.map((pContact, index) =>
                                    <FormControlLabel
                                        key={pContact.guid}
                                        label={pContact.description}
                                        control={
                                            <Checkbox
                                                size="small"
                                                checked={projectContactsChecked[index]}
                                                value={pContact.guid}
                                                onChange={(e) => {
                                                    handleChangeSingle(e, index, projectContactsChecked, setProjectContactsChecked);
                                                    handleCheckedSingle(e.target);
                                                }}
                                            />
                                        }
                                    />
                                )}
                            </Box>
                        </div>
                    </td>

                    <td className="col-3 pt-3">
                        <div>
                            <FormControlLabel
                                label={<b>TASK WORKFLOW</b>}
                                control={
                                    <Checkbox
                                        size="small"
                                        color="success"
                                        checked={checkChecked(taskWorkflowChecked)}
                                        indeterminate={checkIndeterminate(taskWorkflowChecked)}
                                        onChange={(e) => {
                                            handleChangeAll(e, taskWorkflowChecked, setTaskWorkflowChecked);
                                            handleCheckedAll(e.target, taskWorkflow);
                                        }}
                                    />
                                }
                            />
                            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                {taskWorkflow.map((tskWorkflow, index) =>
                                    <FormControlLabel
                                        key={tskWorkflow.guid}
                                        label={tskWorkflow.description}
                                        control={
                                            <Checkbox
                                                size="small"
                                                checked={taskWorkflowChecked[index]}
                                                value={tskWorkflow.guid}
                                                onChange={(e) => {
                                                    handleChangeSingle(e, index, taskWorkflowChecked, setTaskWorkflowChecked);
                                                    handleCheckedSingle(e.target);
                                                }}
                                            />
                                        }
                                    />
                                )}
                            </Box>
                        </div>
                    </td>

                    <td className="col-3 pt-3">
                        <div>
                            <FormControlLabel
                                label={<b>EXTERNAL STAKEHOLDERS</b>}
                                control={
                                    <Checkbox
                                        size="small"
                                        color="success"
                                        checked={checkChecked(externalStakeholdersChecked)}
                                        indeterminate={checkIndeterminate(externalStakeholdersChecked)}
                                        onChange={(e) => {
                                            handleChangeAll(e, externalStakeholdersChecked, setExternalStakeholdersChecked);
                                            handleCheckedAll(e.target, externalStakeholders);
                                        }}
                                    />
                                }
                            />
                            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                {externalStakeholders.map((stakeholder, index) =>
                                    <FormControlLabel
                                        key={stakeholder.guid}
                                        label={stakeholder.description}
                                        control={
                                            <Checkbox
                                                size="small"
                                                checked={externalStakeholdersChecked[index]}
                                                value={stakeholder.guid}
                                                onChange={(e) => {
                                                    handleChangeSingle(e, index, externalStakeholdersChecked, setExternalStakeholdersChecked);
                                                    handleCheckedSingle(e.target);
                                                }}
                                            />
                                        }
                                    />
                                )}
                            </Box>
                        </div>
                    </td>

                    <td className="col-3 pt-3">
                        <div>
                            <FormControlLabel
                                label={<b>PROJECT TEAM MEMBERS</b>}
                                control={
                                    <Checkbox
                                        size="small"
                                        color="success"
                                        checked={checkChecked(projectTeamChecked)}
                                        indeterminate={checkIndeterminate(projectTeamChecked)}
                                        onChange={(e) => {
                                            handleChangeAll(e, projectTeamChecked, setProjectTeamChecked);
                                            handleCheckedAll(e.target, projectTeam);
                                        }}
                                    />
                                }
                            />
                            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                {projectTeam.map((pTeam, index) =>
                                    <FormControlLabel
                                        key={pTeam.guid}
                                        label={pTeam.description}
                                        control={
                                            <Checkbox
                                                size="small"
                                                checked={projectTeamChecked[index]}
                                                value={pTeam.guid}
                                                onChange={(e) => {
                                                    handleChangeSingle(e, index, projectTeamChecked, setProjectTeamChecked);
                                                    handleCheckedSingle(e.target);
                                                }}
                                            />
                                        }
                                    />
                                )}
                            </Box>
                        </div>
                    </td>

                </tr>

                <hr />

                <tr>
                    <td colSpan={3} className="text-center">
                        <h4 className="py-3">FOUNDATION</h4>
                    </td>
                </tr>

                <tr className="row">

                    <td className="col-3">
                        <div>
                            <FormControlLabel
                                label={<b>ROLES & USERS</b>}
                                control={
                                    <Checkbox
                                        size="small"
                                        color="success"
                                        checked={checkChecked(userManagementChecked)}
                                        indeterminate={checkIndeterminate(userManagementChecked)}
                                        onChange={(e) => {
                                            handleChangeAll(e, userManagementChecked, setUserManagementChecked);
                                            handleCheckedAll(e.target, userManagement);
                                        }}
                                    />
                                }
                            />
                            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                {userManagement.map((user, index) =>
                                    <FormControlLabel
                                        key={user.guid}
                                        label={user.description}
                                        control={
                                            <Checkbox
                                                size="small"
                                                checked={userManagementChecked[index]}
                                                value={user.guid}
                                                onChange={(e) => {
                                                    handleChangeSingle(e, index, userManagementChecked, setUserManagementChecked);
                                                    handleCheckedSingle(e.target);
                                                }}
                                            />
                                        }
                                    />
                                )}
                            </Box>
                        </div>
                    </td>

                </tr>

            </table>

        </form>
    );
};

export default RoleCreate;