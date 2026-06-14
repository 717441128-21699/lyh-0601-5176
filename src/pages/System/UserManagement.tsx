import { useState, useMemo } from 'react';
import {
  Users,
  Search,
  Plus,
  Edit2,
  Trash2,
  Shield,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  UserCheck,
  UserX,
  Building2,
  BadgeCheck,
} from 'lucide-react';
import type { User, Role, Organization } from '@/types';

const mockRoles: Role[] = [
  { id: 'role-001', name: '国家药监局管理员', level: 'national', permissions: ['*'] },
  { id: 'role-002', name: '省药监局管理员', level: 'provincial', permissions: ['report.view', 'report.edit'] },
  { id: 'role-003', name: '市药监局管理员', level: 'municipal', permissions: ['report.view'] },
  { id: 'role-004', name: '医院用户', level: 'hospital', permissions: ['report.create', 'report.view'] },
  { id: 'role-005', name: '企业用户', level: 'enterprise', permissions: ['report.view'] },
];

const mockOrgs: Organization[] = [
  { id: 'org-001', name: '国家药品监督管理局', level: 'national', regionCode: '000000', regionName: '全国' },
  { id: 'org-002', name: '江苏省药品监督管理局', level: 'provincial', regionCode: '320000', regionName: '江苏省' },
  { id: 'org-003', name: '广东省药品监督管理局', level: 'provincial', regionCode: '440000', regionName: '广东省' },
  { id: 'org-004', name: '北京市药品监督管理局', level: 'provincial', regionCode: '110000', regionName: '北京市' },
  { id: 'org-005', name: '南京市药品监督管理局', level: 'municipal', regionCode: '320100', regionName: '南京市', parentId: 'org-002' },
  { id: 'org-006', name: '江苏省人民医院', level: 'hospital', regionCode: '320000', regionName: '江苏省', parentId: 'org-002' },
  { id: 'org-007', name: '广州白云山制药股份有限公司', level: 'enterprise', regionCode: '440000', regionName: '广东省' },
  { id: 'org-008', name: '拜耳医药保健有限公司', level: 'enterprise', regionCode: '110000', regionName: '北京市' },
];

const mockUsers: (User & { status: 'active' | 'inactive' })[] = [
  {
    id: 'user-001',
    username: 'admin',
    realName: '系统管理员',
    role: mockRoles[0],
    organization: mockOrgs[0],
    status: 'active',
  },
  {
    id: 'user-002',
    username: 'zhanglei',
    realName: '张磊',
    role: mockRoles[1],
    organization: mockOrgs[1],
    status: 'active',
  },
  {
    id: 'user-003',
    username: 'lihua',
    realName: '李华',
    role: mockRoles[1],
    organization: mockOrgs[2],
    status: 'active',
  },
  {
    id: 'user-004',
    username: 'wangxiaoyan',
    realName: '王晓燕',
    role: mockRoles[2],
    organization: mockOrgs[4],
    status: 'active',
  },
  {
    id: 'user-005',
    username: 'chenyong',
    realName: '陈勇',
    role: mockRoles[3],
    organization: mockOrgs[5],
    status: 'active',
  },
  {
    id: 'user-006',
    username: 'zhaoming',
    realName: '赵明',
    role: mockRoles[3],
    organization: mockOrgs[5],
    status: 'inactive',
  },
  {
    id: 'user-007',
    username: 'liuqing',
    realName: '刘青',
    role: mockRoles[4],
    organization: mockOrgs[6],
    status: 'active',
  },
  {
    id: 'user-008',
    username: 'zhouqiang',
    realName: '周强',
    role: mockRoles[4],
    organization: mockOrgs[7],
    status: 'active',
  },
  {
    id: 'user-009',
    username: 'sunmeili',
    realName: '孙美丽',
    role: mockRoles[2],
    organization: mockOrgs[3],
    status: 'inactive',
  },
  {
    id: 'user-010',
    username: 'wujianguo',
    realName: '吴建国',
    role: mockRoles[3],
    organization: mockOrgs[5],
    status: 'active',
  },
  {
    id: 'user-011',
    username: 'zhengxiaofang',
    realName: '郑小芳',
    role: mockRoles[1],
    organization: mockOrgs[3],
    status: 'active',
  },
  {
    id: 'user-012',
    username: 'fengwei',
    realName: '冯伟',
    role: mockRoles[4],
    organization: mockOrgs[6],
    status: 'inactive',
  },
];

export default function UserManagement() {
  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  const filteredUsers = useMemo(() => {
    return mockUsers.filter(
      (user) =>
        searchText === '' ||
        user.username.toLowerCase().includes(searchText.toLowerCase()) ||
        user.realName.toLowerCase().includes(searchText.toLowerCase()) ||
        user.organization.name.toLowerCase().includes(searchText.toLowerCase())
    );
  }, [searchText]);

  const totalPages = Math.ceil(filteredUsers.length / pageSize);
  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const getRoleLevelColor = (level: string) => {
    switch (level) {
      case 'national':
        return 'bg-purple-100 text-purple-700';
      case 'provincial':
        return 'bg-blue-100 text-accent-blue';
      case 'municipal':
        return 'bg-green-100 text-accent-green';
      case 'hospital':
        return 'bg-orange-100 text-accent-orange';
      case 'enterprise':
        return 'bg-gray-100 text-gray-600';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  };

  const handleEdit = (user: User) => {
    console.log('编辑用户:', user.username);
  };

  const handleDelete = (user: User) => {
    if (confirm(`确定要删除用户 ${user.realName} 吗？`)) {
      console.log('删除用户:', user.username);
    }
  };

  const handlePermissionConfig = (user: User) => {
    console.log('配置权限:', user.username);
  };

  const handleAddUser = () => {
    console.log('新增用户');
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-1">
            <Users className="w-7 h-7 text-primary-600" />
            <h1 className="text-2xl font-bold text-neutral-dark">用户管理</h1>
          </div>
          <p className="text-gray-500">管理系统用户账号与权限配置</p>
        </div>

        <div className="content-card">
          <div className="p-5 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="relative w-72">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={searchText}
                    onChange={(e) => {
                      setSearchText(e.target.value);
                      setCurrentPage(1);
                    }}
                    placeholder="搜索用户名、姓名、所属机构..."
                    className="input-field pl-9 text-sm"
                  />
                </div>
              </div>
              <button
                onClick={handleAddUser}
                className="btn-primary flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                新增用户
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/50">
                  <th className="text-left py-3 px-5 text-sm font-medium text-gray-500">用户信息</th>
                  <th className="text-left py-3 px-5 text-sm font-medium text-gray-500">角色</th>
                  <th className="text-left py-3 px-5 text-sm font-medium text-gray-500">所属机构</th>
                  <th className="text-left py-3 px-5 text-sm font-medium text-gray-500">状态</th>
                  <th className="text-left py-3 px-5 text-sm font-medium text-gray-500">操作</th>
                </tr>
              </thead>
              <tbody>
                {paginatedUsers.map((user) => (
                  <tr
                    key={user.id}
                    className="border-b border-gray-50 hover:bg-gray-50 transition-colors"
                  >
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
                          <span className="text-primary-600 font-medium text-sm">
                            {user.realName.charAt(0)}
                          </span>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-neutral-dark">{user.realName}</p>
                          <p className="text-xs text-gray-400">@{user.username}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-2">
                        <BadgeCheck className="w-4 h-4 text-gray-400" />
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${getRoleLevelColor(
                            user.role.level
                          )}`}
                        >
                          {user.role.name}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-600">{user.organization.name}</span>
                      </div>
                    </td>
                    <td className="py-4 px-5">
                      {user.status === 'active' ? (
                        <span className="badge-success flex items-center gap-1.5 w-fit">
                          <UserCheck className="w-3.5 h-3.5" />
                          启用
                        </span>
                      ) : (
                        <span className="badge-danger flex items-center gap-1.5 w-fit">
                          <UserX className="w-3.5 h-3.5" />
                          禁用
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleEdit(user)}
                          className="p-2 text-gray-500 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                          title="编辑"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handlePermissionConfig(user)}
                          className="p-2 text-gray-500 hover:text-accent-orange hover:bg-orange-50 rounded-lg transition-colors"
                          title="权限配置"
                        >
                          <Shield className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(user)}
                          className="p-2 text-gray-500 hover:text-accent-red hover:bg-red-50 rounded-lg transition-colors"
                          title="删除"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                          <MoreHorizontal className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {paginatedUsers.length === 0 && (
            <div className="py-16 text-center text-gray-400">
              <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>暂无匹配的用户</p>
            </div>
          )}

          {totalPages > 1 && (
            <div className="p-5 border-t border-gray-100 flex items-center justify-between">
              <span className="text-sm text-gray-500">
                共 {filteredUsers.length} 位用户，第 {currentPage} / {totalPages} 页
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-4 h-4 text-gray-600" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                      currentPage === page
                        ? 'bg-primary-600 text-white'
                        : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {page}
                  </button>
                ))}
                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="w-4 h-4 text-gray-600" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
