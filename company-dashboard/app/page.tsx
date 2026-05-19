'use client';

import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import {
  Building2,
  Users,
  BriefcaseBusiness,
  RefreshCw,
  Pencil,
  Trash2,
  Save,
  Plus,
} from 'lucide-react';

type Company = {
  id: string;
  name: string;
  industry: string | null;
  headquarters: string | null;
  created_at: string;
};

type Employee = {
  id: string;
  company_id: string | null;
  full_name: string;
  email: string;
  title: string;
  salary: number;
  status: 'Active' | 'On Leave' | 'Inactive';
  hired_at: string;
  created_at: string;
};


type Project = {
  id: string;
  company_id: string | null;
  owner_employee_id: string | null;
  name: string;
  status: 'Planning' | 'In Progress' | 'Blocked' | 'Done';
  budget: number;
  due_date: string | null;
  created_at: string;
};


// const supabase = createClient(

//   process.env.NEXT_PUBLIC_SUPABASE_URL!,
//   process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
// );

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

const money = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

const emptyCompany = { name: '', industry: '', headquarters: '' };
const emptyEmployee: {
  full_name: string;
  email: string;
  title: string;
  salary: string;
  status: Employee['status'];
  company_id: string;
} = {
  full_name: '',
  email: '',
  title: '',
  salary: '',
  status: 'Active',
  company_id: '',
};
const emptyProject: {
  name: string;
  status: Project['status'];
  budget: string;
  due_date: string;
  company_id: string;
  owner_employee_id: string;
} = {
  name: '',
  status: 'Planning',
  budget: '',
  due_date: '',
  company_id: '',
  owner_employee_id: '',
};

export default function Page() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);

  const [companyForm, setCompanyForm] = useState(emptyCompany);
  const [employeeForm, setEmployeeForm] = useState(emptyEmployee);
  const [projectForm, setProjectForm] = useState(emptyProject);

  const [editingCompanyId, setEditingCompanyId] = useState<string | null>(null);
  const [editingEmployeeId, setEditingEmployeeId] = useState<string | null>(null);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<'company' | 'employee' | 'project' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const companyById = useMemo(() => {
    return Object.fromEntries(companies.map((c) => [c.id, c.name]));
  }, [companies]);

  const employeeById = useMemo(() => {
    return Object.fromEntries(employees.map((e) => [e.id, e.full_name]));
  }, [employees]);

  async function loadAll() {
    setLoading(true);
    setError(null);

    const [companiesRes, employeesRes, projectsRes] = await Promise.all([
      supabase.from('companies').select('*').order('name', { ascending: true }),
      supabase.from('employees').select('*').order('full_name', { ascending: true }),
      supabase.from('projects').select('*').order('name', { ascending: true }),
    ]);

    if (companiesRes.error) return setError(companiesRes.error.message);
    if (employeesRes.error) return setError(employeesRes.error.message);
    if (projectsRes.error) return setError(projectsRes.error.message);

    setCompanies((companiesRes.data ?? []) as Company[]);
    setEmployees((employeesRes.data ?? []) as Employee[]);
    setProjects((projectsRes.data ?? []) as Project[]);
    setLoading(false);
  }

  useEffect(() => {
    void loadAll();
  }, []);

  function resetCompanyForm() {
    setCompanyForm(emptyCompany);
    setEditingCompanyId(null);
  }

  function resetEmployeeForm() {
    setEmployeeForm(emptyEmployee);
    setEditingEmployeeId(null);
  }

  function resetProjectForm() {
    setProjectForm(emptyProject);
    setEditingProjectId(null);
  }

  function badgeClass(status: string) {
    const map: Record<string, string> = {
      Active: 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30',
      'On Leave': 'bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30',
      Inactive: 'bg-slate-500/20 text-slate-200 ring-1 ring-slate-500/30',
      Planning: 'bg-blue-500/15 text-blue-300 ring-1 ring-blue-500/30',
      'In Progress': 'bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-500/30',
      Blocked: 'bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/30',
      Done: 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30',
    };
    return map[status] ?? 'bg-white/10 text-white/70 ring-1 ring-white/10';
  }

  async function saveCompany(e: React.FormEvent) {
    e.preventDefault();
    setSaving('company');
    setError(null);

    const payload = {
      name: companyForm.name.trim(),
      industry: companyForm.industry.trim() || null,
      headquarters: companyForm.headquarters.trim() || null,
    };

    const result = editingCompanyId
      ? await supabase.from('companies').update(payload).eq('id', editingCompanyId)
      : await supabase.from('companies').insert([payload]);

    if (result.error) {
      setError(result.error.message);
    } else {
      resetCompanyForm();
      await loadAll();
    }

    setSaving(null);
  }

  async function saveEmployee(e: React.FormEvent) {
    e.preventDefault();
    setSaving('employee');
    setError(null);

    const payload = {
      full_name: employeeForm.full_name.trim(),
      email: employeeForm.email.trim(),
      title: employeeForm.title.trim(),
      salary: Number(employeeForm.salary || 0),
      status: employeeForm.status,
      company_id: employeeForm.company_id || null,
    };

    const result = editingEmployeeId
      ? await supabase.from('employees').update(payload).eq('id', editingEmployeeId)
      : await supabase.from('employees').insert([payload]);

    if (result.error) {
      setError(result.error.message);
    } else {
      resetEmployeeForm();
      await loadAll();
    }

    setSaving(null);
  }

  async function saveProject(e: React.FormEvent) {
    e.preventDefault();
    setSaving('project');
    setError(null);

    const payload = {
      name: projectForm.name.trim(),
      status: projectForm.status,
      budget: Number(projectForm.budget || 0),
      due_date: projectForm.due_date || null,
      company_id: projectForm.company_id || null,
      owner_employee_id: projectForm.owner_employee_id || null,
    };

    const result = editingProjectId
      ? await supabase.from('projects').update(payload).eq('id', editingProjectId)
      : await supabase.from('projects').insert([payload]);

    if (result.error) {
      setError(result.error.message);
    } else {
      resetProjectForm();
      await loadAll();
    }

    setSaving(null);
  }

  async function deleteRow(table: 'companies' | 'employees' | 'projects', id: string) {
    const ok = window.confirm(`Delete this ${table.slice(0, -1)}?`);
    if (!ok) return;

    setError(null);
    const result = await supabase.from(table).delete().eq('id', id);

    if (result.error) {
      setError(result.error.message);
      return;
    }

    await loadAll();
  }

  function editCompany(c: Company) {
    setEditingCompanyId(c.id);
    setCompanyForm({
      name: c.name,
      industry: c.industry ?? '',
      headquarters: c.headquarters ?? '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function editEmployee(emp: Employee) {
    setEditingEmployeeId(emp.id);
    setEmployeeForm({
      full_name: emp.full_name,
      email: emp.email,
      title: emp.title,
      salary: String(emp.salary),
      status: emp.status,
      company_id: emp.company_id ?? '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function editProject(project: Project) {
    setEditingProjectId(project.id);
    setProjectForm({
      name: project.name,
      status: project.status,
      budget: String(project.budget),
      due_date: project.due_date ?? '',
      company_id: project.company_id ?? '',
      owner_employee_id: project.owner_employee_id ?? '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const stats = {
    companies: companies.length,
    employees: employees.length,
    activeEmployees: employees.filter((e) => e.status === 'Active').length,
    projects: projects.length,
  };

  return (
    <main className="min-h-screen bg-[#07111f] text-slate-100">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-white/10 bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950 p-6 shadow-2xl shadow-cyan-950/30">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-sm text-cyan-200">
                <BriefcaseBusiness className="h-4 w-4" />
                Company Dashboard
              </div>
              <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">
                Beautiful CRUD dashboard for your company schema
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
                Manage companies, employees, and projects from one clean page.
                Perfect for a college demo and quick to customize.
              </p>
            </div>

            <button
              onClick={loadAll}
              className="inline-flex items-center gap-2 self-start rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </button>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard icon={<Building2 className="h-5 w-5" />} label="Companies" value={stats.companies} />
            <StatCard icon={<Users className="h-5 w-5" />} label="Employees" value={stats.employees} />
            <StatCard icon={<Users className="h-5 w-5" />} label="Active Employees" value={stats.activeEmployees} />
            <StatCard icon={<BriefcaseBusiness className="h-5 w-5" />} label="Projects" value={stats.projects} />
          </div>

          {error && (
            <div className="mt-6 rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
              {error}
            </div>
          )}
        </div>

        <div className="mt-8 grid gap-6 xl:grid-cols-3">
          <section className="rounded-[2rem] border border-white/10 bg-white/5 p-5 shadow-xl shadow-black/10 backdrop-blur">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold">Companies</h2>
                <p className="text-sm text-slate-400">Add companies here, then connect employees and projects.</p>
              </div>
            </div>

            <form onSubmit={saveCompany} className="space-y-3">
              <input
                className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 outline-none ring-0 placeholder:text-slate-500"
                placeholder="Company name"
                value={companyForm.name}
                onChange={(e) => setCompanyForm((s) => ({ ...s, name: e.target.value }))}
                required
              />
              <input
                className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 outline-none ring-0 placeholder:text-slate-500"
                placeholder="Industry"
                value={companyForm.industry}
                onChange={(e) => setCompanyForm((s) => ({ ...s, industry: e.target.value }))}
              />
              <input
                className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 outline-none ring-0 placeholder:text-slate-500"
                placeholder="Headquarters"
                value={companyForm.headquarters}
                onChange={(e) => setCompanyForm((s) => ({ ...s, headquarters: e.target.value }))}
              />
              <div className="flex gap-3">
                <button
                  disabled={saving === 'company'}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-cyan-500 px-4 py-3 font-medium text-slate-950 transition hover:bg-cyan-400 disabled:opacity-60"
                >
                  <Plus className="h-4 w-4" />
                  {editingCompanyId ? 'Update company' : 'Add company'}
                </button>
                {editingCompanyId && (
                  <button
                    type="button"
                    onClick={resetCompanyForm}
                    className="rounded-2xl border border-white/10 px-4 py-3 text-sm text-slate-300 hover:bg-white/5"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </section>

          <section className="rounded-[2rem] border border-white/10 bg-white/5 p-5 shadow-xl shadow-black/10 backdrop-blur">
            <h2 className="text-xl font-semibold">Employees</h2>
            <p className="mb-4 text-sm text-slate-400">Create, edit, and delete employees.</p>

            <form onSubmit={saveEmployee} className="space-y-3">
              <input
                className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 outline-none placeholder:text-slate-500"
                placeholder="Full name"
                value={employeeForm.full_name}
                onChange={(e) => setEmployeeForm((s) => ({ ...s, full_name: e.target.value }))}
                required
              />
              <input
                className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 outline-none placeholder:text-slate-500"
                placeholder="Email"
                type="email"
                value={employeeForm.email}
                onChange={(e) => setEmployeeForm((s) => ({ ...s, email: e.target.value }))}
                required
              />
              <input
                className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 outline-none placeholder:text-slate-500"
                placeholder="Title"
                value={employeeForm.title}
                onChange={(e) => setEmployeeForm((s) => ({ ...s, title: e.target.value }))}
                required
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 outline-none placeholder:text-slate-500"
                  placeholder="Salary"
                  type="number"
                  value={employeeForm.salary}
                  onChange={(e) => setEmployeeForm((s) => ({ ...s, salary: e.target.value }))}
                />
                <select
                  className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 outline-none"
                  value={employeeForm.status}
                  onChange={(e) => setEmployeeForm((s) => ({ ...s, status: e.target.value as Employee['status'] }))}
                >
                  <option>Active</option>
                  <option>On Leave</option>
                  <option>Inactive</option>
                </select>
              </div>
              <select
                className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 outline-none"
                value={employeeForm.company_id}
                onChange={(e) => setEmployeeForm((s) => ({ ...s, company_id: e.target.value }))}
              >
                <option value="">Unassigned company</option>
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <div className="flex gap-3">
                <button
                  disabled={saving === 'employee'}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-cyan-500 px-4 py-3 font-medium text-slate-950 transition hover:bg-cyan-400 disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />
                  {editingEmployeeId ? 'Update employee' : 'Add employee'}
                </button>
                {editingEmployeeId && (
                  <button
                    type="button"
                    onClick={resetEmployeeForm}
                    className="rounded-2xl border border-white/10 px-4 py-3 text-sm text-slate-300 hover:bg-white/5"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </section>

          <section className="rounded-[2rem] border border-white/10 bg-white/5 p-5 shadow-xl shadow-black/10 backdrop-blur">
            <h2 className="text-xl font-semibold">Projects</h2>
            <p className="mb-4 text-sm text-slate-400">Track project status, budget, and owner.</p>

            <form onSubmit={saveProject} className="space-y-3">
              <input
                className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 outline-none placeholder:text-slate-500"
                placeholder="Project name"
                value={projectForm.name}
                onChange={(e) => setProjectForm((s) => ({ ...s, name: e.target.value }))}
                required
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 outline-none"
                  value={projectForm.status}
                  onChange={(e) => setProjectForm((s) => ({ ...s, status: e.target.value as Project['status'] }))}
                >
                  <option>Planning</option>
                  <option>In Progress</option>
                  <option>Blocked</option>
                  <option>Done</option>
                </select>
                <input
                  className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 outline-none placeholder:text-slate-500"
                  placeholder="Budget"
                  type="number"
                  value={projectForm.budget}
                  onChange={(e) => setProjectForm((s) => ({ ...s, budget: e.target.value }))}
                />
              </div>
              <input
                className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 outline-none"
                type="date"
                value={projectForm.due_date}
                onChange={(e) => setProjectForm((s) => ({ ...s, due_date: e.target.value }))}
              />
              <select
                className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 outline-none"
                value={projectForm.company_id}
                onChange={(e) => setProjectForm((s) => ({ ...s, company_id: e.target.value }))}
              >
                <option value="">Unassigned company</option>
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <select
                className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 outline-none"
                value={projectForm.owner_employee_id}
                onChange={(e) => setProjectForm((s) => ({ ...s, owner_employee_id: e.target.value }))}
              >
                <option value="">No owner</option>
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.full_name}
                  </option>
                ))}
              </select>
              <div className="flex gap-3">
                <button
                  disabled={saving === 'project'}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-cyan-500 px-4 py-3 font-medium text-slate-950 transition hover:bg-cyan-400 disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />
                  {editingProjectId ? 'Update project' : 'Add project'}
                </button>
                {editingProjectId && (
                  <button
                    type="button"
                    onClick={resetProjectForm}
                    className="rounded-2xl border border-white/10 px-4 py-3 text-sm text-slate-300 hover:bg-white/5"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </section>
        </div>

        <div className="mt-8 grid gap-6 xl:grid-cols-2">
          <TableShell title="Companies" loading={loading}>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="text-slate-400">
                  <tr>
                    <th className="py-3 pr-4">Name</th>
                    <th className="py-3 pr-4">Industry</th>
                    <th className="py-3 pr-4">HQ</th>
                    <th className="py-3 pr-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {companies.map((c) => (
                    <tr key={c.id} className="border-t border-white/10">
                      <td className="py-3 pr-4 font-medium">{c.name}</td>
                      <td className="py-3 pr-4 text-slate-300">{c.industry ?? '—'}</td>
                      <td className="py-3 pr-4 text-slate-300">{c.headquarters ?? '—'}</td>
                      <td className="py-3 pr-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => editCompany(c)}
                            className="rounded-xl border border-white/10 p-2 hover:bg-white/5"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => deleteRow('companies', c.id)}
                            className="rounded-xl border border-white/10 p-2 hover:bg-white/5"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </TableShell>

          <TableShell title="Employees" loading={loading}>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="text-slate-400">
                  <tr>
                    <th className="py-3 pr-4">Employee</th>
                    <th className="py-3 pr-4">Company</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 pr-4">Pay</th>
                    <th className="py-3 pr-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map((e) => (
                    <tr key={e.id} className="border-t border-white/10">
                      <td className="py-3 pr-4">
                        <div className="font-medium">{e.full_name}</div>
                        <div className="text-slate-400">{e.title}</div>
                      </td>
                      <td className="py-3 pr-4 text-slate-300">{e.company_id ? companyById[e.company_id] ?? '—' : '—'}</td>
                      <td className="py-3 pr-4">
                        <span className={`rounded-full px-2.5 py-1 text-xs ${badgeClass(e.status)}`}>{e.status}</span>
                      </td>
                      <td className="py-3 pr-4 text-slate-300">{money.format(Number(e.salary || 0))}</td>
                      <td className="py-3 pr-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => editEmployee(e)}
                            className="rounded-xl border border-white/10 p-2 hover:bg-white/5"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => deleteRow('employees', e.id)}
                            className="rounded-xl border border-white/10 p-2 hover:bg-white/5"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </TableShell>
        </div>

        <div className="mt-6">
          <TableShell title="Projects" loading={loading}>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="text-slate-400">
                  <tr>
                    <th className="py-3 pr-4">Project</th>
                    <th className="py-3 pr-4">Company</th>
                    <th className="py-3 pr-4">Owner</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 pr-4">Budget</th>
                    <th className="py-3 pr-4">Due</th>
                    <th className="py-3 pr-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {projects.map((p) => (
                    <tr key={p.id} className="border-t border-white/10">
                      <td className="py-3 pr-4 font-medium">{p.name}</td>
                      <td className="py-3 pr-4 text-slate-300">{p.company_id ? companyById[p.company_id] ?? '—' : '—'}</td>
                      <td className="py-3 pr-4 text-slate-300">
                        {p.owner_employee_id ? employeeById[p.owner_employee_id] ?? '—' : '—'}
                      </td>
                      <td className="py-3 pr-4">
                        <span className={`rounded-full px-2.5 py-1 text-xs ${badgeClass(p.status)}`}>{p.status}</span>
                      </td>
                      <td className="py-3 pr-4 text-slate-300">{money.format(Number(p.budget || 0))}</td>
                      <td className="py-3 pr-4 text-slate-300">{p.due_date ?? '—'}</td>
                      <td className="py-3 pr-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => editProject(p)}
                            className="rounded-xl border border-white/10 p-2 hover:bg-white/5"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => deleteRow('projects', p.id)}
                            className="rounded-xl border border-white/10 p-2 hover:bg-white/5"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </TableShell>
        </div>
      </div>
    </main>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4 shadow-lg shadow-black/10">
      <div className="flex items-center justify-between">
        <div className="rounded-xl border border-white/10 bg-white/5 p-2 text-cyan-200">{icon}</div>
      </div>
      <div className="mt-4 text-3xl font-semibold">{value}</div>
      <div className="mt-1 text-sm text-slate-400">{label}</div>
    </div>
  );
}

function TableShell({
  title,
  loading,
  children,
}: {
  title: string;
  loading: boolean;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-[2rem] border border-white/10 bg-white/5 p-5 shadow-xl shadow-black/10 backdrop-blur">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-semibold">{title}</h2>
        {loading && <span className="text-sm text-slate-400">Loading…</span>}
      </div>
      {children}
    </section>
  );
}