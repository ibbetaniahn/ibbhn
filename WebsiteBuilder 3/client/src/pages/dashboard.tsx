import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Users, Clock, CheckCircle, XCircle, FileText, UserCheck, Heart, Search, Filter, Plus, Download, LogOut, Shield, Eye } from "lucide-react";
import { format, isAfter, startOfYear } from "date-fns";
import { es } from "date-fns/locale";
import { formatDateForDisplay } from "@/lib/date-utils";
import { exportMembershipCSV, downloadCSV, type CSVExportOptions } from "@/lib/csv-export";
import { useState, useMemo } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import type { MembershipApplication } from "@shared/schema";

export default function Dashboard() {
  const { data: applications = [], isLoading } = useQuery<MembershipApplication[]>({
    queryKey: ["/api/membership-applications"],
  });

  const { user: authUser, isAdmin, logout } = useAuth();
  const [, setLocation] = useLocation();

  const handleLogout = async () => {
    await logout();
    setLocation("/login");
  };

  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [exportOptions, setExportOptions] = useState<CSVExportOptions>({
    includePersonalInfo: true,
    includeTestimony: false,
    includeMembershipInfo: true,
    includeContactInfo: true,
    approvedOnly: false,
  });

  const handleExportCSV = () => {
    try {
      const csvContent = exportMembershipCSV(applications, exportOptions);
      const filename = exportOptions.approvedOnly ? "miembros-aprobados" : "solicitudes-membresia";
      downloadCSV(csvContent, filename);
      setExportDialogOpen(false);
    } catch (error) {
      console.error("Error exporting CSV:", error);
    }
  };

  // Search and filter state
  const [searchTerm, setSearchTerm] = useState("");
  const [genderFilter, setGenderFilter] = useState("all");
  const [maritalStatusFilter, setMaritalStatusFilter] = useState("all");
  const [ministryFilter, setMinistryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  // Calculate statistics
  const statistics = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const currentYearStart = startOfYear(new Date());
    
    const totalApplications = applications.length;
    const pendingApplications = applications.filter(app => app.status === "pending").length;
    const approvedApplications = applications.filter(app => app.status === "approved").length;
    const rejectedApplications = applications.filter(app => app.status === "rejected").length;
    
    // Active members (approved with active membership status)
    const activeMembers = applications.filter(app => 
      app.status === "approved" && app.membershipStatus === "active"
    ).length;
    
    // New members this year (approved in current year)
    const newMembersThisYear = applications.filter(app => 
      app.status === "approved" && 
      app.membershipDate && 
      isAfter(new Date(app.membershipDate), currentYearStart)
    ).length;
    
    // Baptisms this year at Betania Baptist Church
    const baptismsThisYear = applications.filter(app => 
      app.baptismDate && 
      app.baptismPlace?.toLowerCase().includes("betania") &&
      isAfter(new Date(app.baptismDate), currentYearStart)
    ).length;
    
    // Gender distribution (approved members only)
    const approvedMembers = applications.filter(app => app.status === "approved");
    const femaleMembers = approvedMembers.filter(app => app.gender === "Femenino").length;
    const maleMembers = approvedMembers.filter(app => app.gender === "Masculino").length;
    
    return {
      totalApplications,
      pendingApplications,
      approvedApplications,
      rejectedApplications,
      activeMembers,
      newMembersThisYear,
      baptismsThisYear,
      femaleMembers,
      maleMembers
    };
  }, [applications]);

  // Filter applications based on search and filters
  const filteredApplications = useMemo(() => {
    return applications.filter(app => {
      const matchesSearch = searchTerm === "" || 
        app.fullName.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesGender = genderFilter === "all" || app.gender === genderFilter;
      const matchesMaritalStatus = maritalStatusFilter === "all" || app.maritalStatus === maritalStatusFilter;
      const matchesMinistry = ministryFilter === "all" || (Array.isArray(app.ministry) ? app.ministry.includes(ministryFilter) : app.ministry === ministryFilter);
      const matchesStatus = statusFilter === "all" || app.status === statusFilter;
      
      return matchesSearch && matchesGender && matchesMaritalStatus && matchesMinistry && matchesStatus;
    });
  }, [applications, searchTerm, genderFilter, maritalStatusFilter, ministryFilter, statusFilter]);

  const uniqueMinistries = [
    "Ancianos",
    "Diáconos",
    "Ministerio de Logística",
    "Ministerio de Adoración Congregacional",
    "Ministerio de Educación",
    "Ministerio de Alcance",
    "Ministerio de Finanzas y Administración",
    "Ministerio de Mantenimiento",
    "Ministerio de Comunión",
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-32 bg-gray-200 dark:bg-gray-700 rounded"></div>
              ))}
            </div>
            <div className="h-96 bg-gray-200 dark:bg-gray-700 rounded"></div>
          </div>
        </div>
      </div>
    );
  }



  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
          <Clock className="w-3 h-3 mr-1" />
          Pendiente
        </Badge>;
      case "approved":
        return <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
          <CheckCircle className="w-3 h-3 mr-1" />
          Aprobado
        </Badge>;
      case "rejected":
        return <Badge variant="secondary" className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
          <XCircle className="w-3 h-3 mr-1" />
          Rechazado
        </Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Panel de Administración
              </h1>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                Gestión de solicitudes de membresía - Iglesia Bautista Betania
              </p>
            </div>
            <div className="flex items-center gap-2">
              {isAdmin && (
                <Button variant="outline" size="sm" asChild>
                  <Link href="/users" className="inline-flex items-center gap-1">
                    <Shield className="w-4 h-4" />
                    Usuarios
                  </Link>
                </Button>
              )}
              <Button variant="outline" size="sm" asChild>
                <Link href="/membership-form" className="inline-flex items-center gap-1">
                  <Plus className="w-4 h-4" />
                  Nueva Solicitud
                </Link>
              </Button>
              <div className="flex items-center gap-2 border-l pl-3 ml-1">
                <div className="text-right hidden sm:block">
                  <div className="text-sm font-medium text-gray-900 dark:text-white flex items-center gap-1">
                    {authUser?.displayName}
                    {isAdmin
                      ? <Shield className="w-3 h-3 text-blue-600" />
                      : <Eye className="w-3 h-3 text-gray-400" />
                    }
                  </div>
                  <div className="text-xs text-gray-500">{isAdmin ? "Administrador" : "Solo lectura"}</div>
                </div>
                <Button variant="ghost" size="sm" onClick={handleLogout} title="Cerrar sesión">
                  <LogOut className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Welcome Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border-blue-200 dark:border-blue-800">
          <CardContent className="p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              {`¡Bienvenido, ${authUser?.displayName || 'al Panel'}!`}
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {isAdmin
                ? 'Puedes gestionar las solicitudes de membresía, revisar estadísticas y administrar usuarios.'
                : 'Puedes consultar las solicitudes de membresía y revisar las estadísticas de la iglesia.'
              }
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Solicitudes</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{statistics.totalApplications}</div>
              <p className="text-xs text-muted-foreground">
                Todas las aplicaciones recibidas
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pendientes</CardTitle>
              <Clock className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{statistics.pendingApplications}</div>
              <p className="text-xs text-muted-foreground">
                Esperando revisión
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Aprobadas</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{statistics.approvedApplications}</div>
              <p className="text-xs text-muted-foreground">
                Membresías aceptadas
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Rechazadas</CardTitle>
              <XCircle className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{statistics.rejectedApplications}</div>
              <p className="text-xs text-muted-foreground">
                Solicitudes denegadas
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Additional Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Nuevos Miembros {new Date().getFullYear()}</CardTitle>
              <UserCheck className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{statistics.newMembersThisYear}</div>
              <p className="text-xs text-muted-foreground">
                Miembros agregados este año
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Bautismos en Betania</CardTitle>
              <Heart className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">{statistics.baptismsThisYear}</div>
              <p className="text-xs text-muted-foreground">
                Bautismos este año en la iglesia
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Hermanas</CardTitle>
              <Users className="h-4 w-4 text-pink-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-pink-600">{statistics.femaleMembers}</div>
              <p className="text-xs text-muted-foreground">
                Miembros femeninos aprobados
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Hermanos</CardTitle>
              <Users className="h-4 w-4 text-blue-700" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-700">{statistics.maleMembers}</div>
              <p className="text-xs text-muted-foreground">
                Miembros masculinos aprobados
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filter Section */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              Buscar y Filtrar Miembros
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Buscar por nombre..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              
              <Select value={genderFilter} onValueChange={setGenderFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Género" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los géneros</SelectItem>
                  <SelectItem value="Masculino">Masculino</SelectItem>
                  <SelectItem value="Femenino">Femenino</SelectItem>
                </SelectContent>
              </Select>

              <Select value={maritalStatusFilter} onValueChange={setMaritalStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Estado Civil" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los estados</SelectItem>
                  <SelectItem value="Soltero(a)">Soltero(a)</SelectItem>
                  <SelectItem value="Casado(a)">Casado(a)</SelectItem>
                  <SelectItem value="Divorciado(a)">Divorciado(a)</SelectItem>
                  <SelectItem value="Separado(a)">Separado(a)</SelectItem>
                  <SelectItem value="Viudo(a)">Viudo(a)</SelectItem>
                </SelectContent>
              </Select>

              <Select value={ministryFilter} onValueChange={setMinistryFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Ministerio" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los ministerios</SelectItem>
                  {uniqueMinistries.map((ministry) => (
                    <SelectItem key={ministry} value={ministry || ""}>
                      {ministry || "Sin ministerio"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los estados</SelectItem>
                  <SelectItem value="pending">Pendiente</SelectItem>
                  <SelectItem value="approved">Aprobado</SelectItem>
                  <SelectItem value="rejected">Rechazado</SelectItem>
                </SelectContent>
              </Select>

              {/* Export Button */}
              <Dialog open={exportDialogOpen} onOpenChange={setExportDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="bg-green-50 border-green-200 text-green-700 hover:bg-green-100 dark:bg-green-900/20 dark:border-green-700 dark:text-green-300">
                    <Download className="w-4 h-4 mr-2" />
                    Exportar CSV
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>Exportar Datos en CSV</DialogTitle>
                    <DialogDescription>
                      Selecciona qué datos incluir en la exportación. El archivo se puede abrir en Excel, Google Sheets o cualquier programa de hojas de cálculo.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="space-y-3">
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id="includePersonalInfo"
                          checked={exportOptions.includePersonalInfo}
                          onChange={(e) => setExportOptions(prev => ({ ...prev, includePersonalInfo: e.target.checked }))}
                          className="rounded border-gray-300"
                        />
                        <label htmlFor="includePersonalInfo" className="text-sm font-medium">
                          Información Personal
                        </label>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id="includeContactInfo"
                          checked={exportOptions.includeContactInfo}
                          onChange={(e) => setExportOptions(prev => ({ ...prev, includeContactInfo: e.target.checked }))}
                          className="rounded border-gray-300"
                        />
                        <label htmlFor="includeContactInfo" className="text-sm font-medium">
                          Información de Contacto
                        </label>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id="includeMembershipInfo"
                          checked={exportOptions.includeMembershipInfo}
                          onChange={(e) => setExportOptions(prev => ({ ...prev, includeMembershipInfo: e.target.checked }))}
                          className="rounded border-gray-300"
                        />
                        <label htmlFor="includeMembershipInfo" className="text-sm font-medium">
                          Información de Membresía
                        </label>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id="includeTestimony"
                          checked={exportOptions.includeTestimony}
                          onChange={(e) => setExportOptions(prev => ({ ...prev, includeTestimony: e.target.checked }))}
                          className="rounded border-gray-300"
                        />
                        <label htmlFor="includeTestimony" className="text-sm font-medium">
                          Testimonio de Salvación
                        </label>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id="approvedOnly"
                          checked={exportOptions.approvedOnly}
                          onChange={(e) => setExportOptions(prev => ({ ...prev, approvedOnly: e.target.checked }))}
                          className="rounded border-gray-300"
                        />
                        <label htmlFor="approvedOnly" className="text-sm font-medium">
                          Solo Miembros Aprobados
                        </label>
                      </div>
                    </div>
                    
                    <div className="flex justify-end space-x-2 pt-4">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setExportDialogOpen(false)}
                      >
                        Cancelar
                      </Button>
                      <Button
                        type="button"
                        onClick={handleExportCSV}
                        className="bg-green-600 hover:bg-green-700 text-white"
                      >
                        <Download className="w-4 h-4 mr-2" />
                        Exportar
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </CardContent>
        </Card>

        {/* Applications Table */}
        <Card>
          <CardHeader>
            <CardTitle>Solicitudes de Membresía</CardTitle>
            <CardDescription>
              Gestiona y revisa todas las solicitudes de membresía de la iglesia
              {filteredApplications.length !== applications.length && (
                <span className="ml-2 text-sm font-medium">
                  ({filteredApplications.length} de {applications.length} resultados)
                </span>
              )}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Nombre Completo</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Fecha de Nacimiento</TableHead>
                    <TableHead>Estado Civil</TableHead>
                    <TableHead>Fecha de Envío</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {applications.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8 text-gray-500 dark:text-gray-400">
                        No hay solicitudes de membresía aún.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredApplications
                      .sort((a, b) => {
                        const dateA = a.submittedAt ? new Date(a.submittedAt).getTime() : 0;
                        const dateB = b.submittedAt ? new Date(b.submittedAt).getTime() : 0;
                        return dateB - dateA;
                      })
                      .map((application) => (
                        <TableRow key={application.id}>
                          <TableCell className="font-medium">{application.id}</TableCell>
                          <TableCell>{application.fullName}</TableCell>
                          <TableCell>{application.email}</TableCell>
                          <TableCell>
                            {formatDateForDisplay(application.dateOfBirth)}
                          </TableCell>
                          <TableCell>
                            {application.maritalStatus || "No especificado"}
                          </TableCell>
                          <TableCell>
                            {application.submittedAt ? format(new Date(application.submittedAt), "dd/MM/yyyy HH:mm", { locale: es }) : "N/A"}
                          </TableCell>
                          <TableCell>{getStatusBadge(application.status || "pending")}</TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="outline"
                              size="sm"
                              asChild
                            >
                              <Link href={`/application/${application.id}`}>
                                Ver Detalles
                              </Link>
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}