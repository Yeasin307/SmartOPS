import React, { useState, useEffect } from 'react'
import Select from "react-select";
import { post, del } from '../../utils/httpHelper';
import useAuth from '../../hooks/useAuth';
import getCompanies from '../../assets/data/company/companies.json';
import getCompanyTypes from '../../assets/data/company/company-types.json';
import getProjectStakeholders from '../../assets/data/project/project-stakeholders.json';

const ProjectStakeholders = ({ projectGuid }) => {
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [projectStakeholders, setProjectStakeholders] = useState([]);
    const [companies, setCompanies] = useState([]);
    const [companyTypes, setCompanyTypes] = useState([]);
    const [stakeCategory, setStakeCategory] = useState({});
    const [stakeholder, setStakeholder] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [refresh, setRefresh] = useState(0);
    const [errors, setErrors] = useState({});
    const { myPermissions } = useAuth();

    useEffect(() => {
        (async () => {
            // const companiesRes = await get("/api/Company/GetAll");
            // const companyTypesRes = await get("/api/CompanyType/GetAll");
            setCompanies(getCompanies.data);
            setCompanyTypes(getCompanyTypes.data);
        })();
    }, []);

    useEffect(() => {
        (async () => {
            // const res = await get(`/api/Project/ExternalStakeholders/GetByProject/${projectGuid}`);
            setProjectStakeholders(getProjectStakeholders.data);
        })();
    }, [projectGuid, refresh]);

    let stakeholders = []
    companies.forEach(comp => {
        const obj = {};
        obj["label"] = comp.name;
        obj["value"] = comp.guid;
        stakeholders.push(obj);
    });

    let categories = []
    companyTypes.forEach(compType => {
        const obj = {};
        obj["label"] = compType.type;
        obj["value"] = compType.guid;
        if (!compType.isADeveloper) {
            categories.push(obj);
        }
    });

    const handleCreate = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const res = await post('/api/Project/ExternalStakeholders',
                {
                    projectGuid,
                    companyGuid: stakeholder.value,
                    companyTypeGuid: stakeCategory.value
                })
            if (res?.success === true) {
                setStakeCategory({});
                setStakeholder({});
                setSubmitting(false);
                setProjectStakeholders([res.data, ...projectStakeholders]);
                setErrors({});
            }
        } catch (error) {
            setErrors(error?.response?.data?.errors);
            setSubmitting(false);
        }
    }

    const handleDelete = async (guid) => {
        try {
            const res = await del(`/api/Project/ExternalStakeholders/${guid}`)
            if (res?.success === true) {
                setRefresh(refresh + 1);
                setErrors({});
            }
        } catch (error) {
            setErrors(error?.response?.data?.errors);
        }
    }

    const hide = {
        maxHeight: 0,
        transition: "500ms ease-in",
    };

    const show = {
        maxHeight: "500px",
        transition: "1000ms ease-out",
    };

    return (
        <div>
            <strong>
                <i className="fas fa-users mr-1" /> Stakeholders
                <span
                    className='text-primary float-right'
                    style={{ cursor: 'pointer' }}
                    onClick={() => setShowCreateForm(!showCreateForm)}
                    hidden={!myPermissions.some(i => i.name === "CreateExternalStakeholder")}
                >
                    <i className={showCreateForm ? 'fas fa-minus' : 'fas fa-plus'} />
                </span>
            </strong>
            <hr />
            <form
                className='form overflow-hidden'
                onSubmit={handleCreate}
                style={showCreateForm ? show : hide}
            >
                <div className='form-group'>
                    <label>Category</label>
                    <Select
                        name="category"
                        className='form-control-xs'
                        options={categories}
                        value={stakeCategory}
                        onChange={(value) => setStakeCategory(value)}
                        menuPortalTarget={document.body}
                    />
                    <span style={{ color: '#dc3545' }}>{errors?.companyTypeGuid}</span>
                </div>

                <div className='form-group'>
                    <label>Stakeholder</label>
                    <Select
                        name="stakeholder"
                        className='form-control-xs'
                        options={stakeholders}
                        value={stakeholder}
                        onChange={(value) => setStakeholder(value)}
                        menuPortalTarget={document.body}
                    />
                    <span style={{ color: '#dc3545' }}>{errors?.companyGuid}</span>
                </div>

                <div className='form-group text-center'>
                    {submitting ?
                        <button
                            disabled
                            className='btn btn-flat btn-block btn-sm btn-primary'
                        >
                            Working
                        </button>
                        :
                        <button className='btn btn-flat btn-block btn-sm btn-primary'>Add</button>
                    }
                </div>

            </form>

            <ul
                className="list-group list-group-unbordered mb-3"
                hidden={!myPermissions.some(i => i.name === "ReadExternalStakeholder")}
            >

                {projectStakeholders.map(stake => {
                    return (
                        <li
                            className="list-group-item"
                            key={stake.guid}
                        >
                            <i
                                className='fas fa-trash text-danger'
                                style={{ cursor: 'pointer' }}
                                onClick={() => handleDelete(stake.guid)}
                                hidden={!myPermissions.some(i => i.name === "DeleteExternalStakeholder")}
                            />
                            &nbsp;
                            <span className='text-primary'>{stake?.companyType?.type}</span>
                            <span className="float-right">{stake?.company?.name}</span>
                        </li>
                    )
                })
                }
            </ul>
        </div>
    );
};

export default ProjectStakeholders;