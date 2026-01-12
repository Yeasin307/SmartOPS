
const usePermissions = (permissions) => {

    const company = [];
    const companyType = [];
    const contacts = [];
    const project = [];
    const projectType = [];
    const task = [];
    const taskAdmin = [];
    const sla = [];
    const slaAdmin = [];
    const hardware = [];
    const integration = [];
    const projectFeatures = [];
    const projectContacts = [];
    const taskWorkflow = [];
    const userManagement = [];
    const externalStakeholders = [];
    const projectTeam = [];

    permissions?.forEach(permission => {
        if (permission.menu === "Company") {
            company.push(permission);
        }
        else if (permission.menu === "CompanyType") {
            companyType.push(permission);
        }
        else if (permission.menu === "Contacts") {
            contacts.push(permission);
        }
        else if (permission.menu === "Project") {
            project.push(permission);
        }
        else if (permission.menu === "Project Type") {
            projectType.push(permission);
        }
        else if (permission.menu === "Task") {
            task.push(permission);
        }
        else if (permission.menu === "Task Admin") {
            taskAdmin.push(permission);
        }
        else if (permission.menu === "SLA") {
            sla.push(permission);
        }
        else if (permission.menu === "SLA Admin") {
            slaAdmin.push(permission);
        }
        else if (permission.menu === "Hardware") {
            hardware.push(permission);
        }
        else if (permission.menu === "Integration") {
            integration.push(permission);
        }
        else if (permission.menu === "Project Features") {
            projectFeatures.push(permission);
        }
        else if (permission.menu === "Project Contacts") {
            projectContacts.push(permission);
        }
        else if (permission.menu === "Task Workflow") {
            taskWorkflow.push(permission);
        }
        else if (permission.menu === "User Management") {
            userManagement.push(permission);
        }
        else if (permission.menu === "External Stakeholders") {
            externalStakeholders.push(permission);
        }
        else if (permission.menu === "Project Team") {
            projectTeam.push(permission);
        }
    })

    return {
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
    }
};

export default usePermissions;