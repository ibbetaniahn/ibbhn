import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/contexts/AuthContext";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Plus, Trash2, Key, Shield, Eye, Users } from "lucide-react";

interface UserRecord {
  id: number;
  username: string;
  displayName: string;
  role: string;
  createdAt: string;
}

export default function UsersPage() {
  const { user: currentUser } = useAuth();
  const { toast } = useToast();
  const [addOpen, setAddOpen] = useState(false);
  const [pwOpen, setPwOpen] = useState<number | null>(null);
  const [newUser, setNewUser] = useState({ username: "", password: "", displayName: "", role: "viewer" });
  const [newPassword, setNewPassword] = useState("");
  const [formError, setFormError] = useState("");

  const { data: users = [], isLoading } = useQuery<UserRecord[]>({
    queryKey: ["/api/users"],
  });

  const createMutation = useMutation({
    mutationFn: (data: typeof newUser) => apiRequest("POST", "/api/users", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      setAddOpen(false);
      setNewUser({ username: "", password: "", displayName: "", role: "viewer" });
      setFormError("");
      toast({ title: "Usuario creado exitosamente" });
    },
    onError: (err: any) => {
      setFormError(err.message || "Error al crear usuario");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/users/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      toast({ title: "Usuario eliminado" });
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const passwordMutation = useMutation({
    mutationFn: ({ id, password }: { id: number; password: string }) =>
      apiRequest("PATCH", `/api/users/${id}/password`, { password }),
    onSuccess: () => {
      setPwOpen(null);
      setNewPassword("");
      toast({ title: "Contraseña actualizada" });
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    if (newUser.password.length < 6) {
      setFormError("La contraseña debe tener al menos 6 caracteres");
      return;
    }
    createMutation.mutate(newUser);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b shadow-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-1" />
                Volver
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <Users className="h-5 w-5" />
                Gestión de Usuarios
              </h1>
              <p className="text-xs text-gray-500">Administra quién tiene acceso al sistema</p>
            </div>
          </div>

          <Dialog open={addOpen} onOpenChange={setAddOpen}>
            <DialogTrigger asChild>
              <Button className="bg-blue-700 hover:bg-blue-800">
                <Plus className="h-4 w-4 mr-1" />
                Nuevo Usuario
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Crear Nuevo Usuario</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreate} className="space-y-4 mt-2">
                {formError && (
                  <Alert variant="destructive">
                    <AlertDescription>{formError}</AlertDescription>
                  </Alert>
                )}
                <div className="space-y-1">
                  <Label>Nombre Completo</Label>
                  <Input
                    placeholder="Juan Pérez"
                    value={newUser.displayName}
                    onChange={e => setNewUser(p => ({ ...p, displayName: e.target.value }))}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <Label>Nombre de Usuario</Label>
                  <Input
                    placeholder="juanperez"
                    value={newUser.username}
                    onChange={e => setNewUser(p => ({ ...p, username: e.target.value }))}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <Label>Contraseña</Label>
                  <Input
                    type="password"
                    placeholder="Mínimo 6 caracteres"
                    value={newUser.password}
                    onChange={e => setNewUser(p => ({ ...p, password: e.target.value }))}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <Label>Rol de Acceso</Label>
                  <Select value={newUser.role} onValueChange={v => setNewUser(p => ({ ...p, role: v }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">
                        <span className="flex items-center gap-2">
                          <Shield className="h-4 w-4 text-blue-600" />
                          Administrador (acceso completo)
                        </span>
                      </SelectItem>
                      <SelectItem value="viewer">
                        <span className="flex items-center gap-2">
                          <Eye className="h-4 w-4 text-gray-500" />
                          Visitante (solo lectura)
                        </span>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-gray-500 mt-1">
                    {newUser.role === "admin"
                      ? "Puede editar miembros, aprobar/rechazar solicitudes y gestionar usuarios."
                      : "Puede ver el panel y perfiles de miembros, pero no puede editar nada."}
                  </p>
                </div>
                <Button type="submit" className="w-full bg-blue-700 hover:bg-blue-800" disabled={createMutation.isPending}>
                  {createMutation.isPending ? "Creando..." : "Crear Usuario"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          <Card className="border-blue-100 bg-blue-50">
            <CardContent className="pt-4 pb-4 flex items-center gap-3">
              <Shield className="h-8 w-8 text-blue-600" />
              <div>
                <div className="text-2xl font-bold text-blue-700">{users.filter(u => u.role === "admin").length}</div>
                <div className="text-sm text-blue-600">Administradores</div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-gray-100">
            <CardContent className="pt-4 pb-4 flex items-center gap-3">
              <Eye className="h-8 w-8 text-gray-400" />
              <div>
                <div className="text-2xl font-bold text-gray-700">{users.filter(u => u.role === "viewer").length}</div>
                <div className="text-sm text-gray-500">Visitantes (solo lectura)</div>
              </div>
            </CardContent>
          </Card>
        </div>

        {isLoading ? (
          <div className="text-center py-8 text-gray-500">Cargando usuarios...</div>
        ) : (
          <div className="space-y-3">
            {users.map(u => (
              <Card key={u.id} className="shadow-sm">
                <CardContent className="py-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm ${u.role === "admin" ? "bg-blue-600" : "bg-gray-400"}`}>
                      {u.displayName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="font-medium text-gray-900 flex items-center gap-2">
                        {u.displayName}
                        {u.id === currentUser?.id && (
                          <span className="text-xs text-gray-400">(tú)</span>
                        )}
                      </div>
                      <div className="text-sm text-gray-500">@{u.username}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge variant={u.role === "admin" ? "default" : "secondary"} className={u.role === "admin" ? "bg-blue-100 text-blue-700 border-blue-200" : ""}>
                      {u.role === "admin" ? (
                        <><Shield className="h-3 w-3 mr-1" />Admin</>
                      ) : (
                        <><Eye className="h-3 w-3 mr-1" />Visitante</>
                      )}
                    </Badge>

                    <Dialog open={pwOpen === u.id} onOpenChange={open => { setPwOpen(open ? u.id : null); setNewPassword(""); }}>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm">
                          <Key className="h-3 w-3 mr-1" />
                          Contraseña
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Cambiar Contraseña — {u.displayName}</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 mt-2">
                          <div className="space-y-1">
                            <Label>Nueva Contraseña</Label>
                            <Input
                              type="password"
                              placeholder="Mínimo 6 caracteres"
                              value={newPassword}
                              onChange={e => setNewPassword(e.target.value)}
                            />
                          </div>
                          <Button
                            className="w-full"
                            onClick={() => passwordMutation.mutate({ id: u.id, password: newPassword })}
                            disabled={newPassword.length < 6 || passwordMutation.isPending}
                          >
                            {passwordMutation.isPending ? "Actualizando..." : "Actualizar Contraseña"}
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>

                    {u.id !== currentUser?.id && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-500 hover:text-red-700 hover:bg-red-50"
                        onClick={() => {
                          if (confirm(`¿Eliminar al usuario "${u.displayName}"?`)) {
                            deleteMutation.mutate(u.id);
                          }
                        }}
                        disabled={deleteMutation.isPending}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
