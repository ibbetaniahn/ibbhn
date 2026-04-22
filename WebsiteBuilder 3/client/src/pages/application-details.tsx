import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { DateInput } from "@/components/ui/date-input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, CheckCircle, XCircle, Clock, User, Mail, Phone, Calendar, MapPin, Edit, Printer, LogOut } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { formatDateForDisplaySpanish, formatDateForDisplay } from "@/lib/date-utils";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import type { MembershipApplication } from "@shared/schema";

// Schema for editing member information
const editMemberSchema = z.object({
  // Personal Information
  fullName: z.string().min(1, "El nombre completo es requerido"),
  email: z.string().email("Correo electrónico inválido"),
  phone: z.string().optional(),
  mobile: z.string().optional(),
  address: z.string().min(1, "La dirección es requerida"),
  dateOfBirth: z.string().min(1, "La fecha de nacimiento es requerida"),
  gender: z.string().min(1, "El género es requerido"),
  profilePicture: z.string().optional(),
  
  // Basic Information
  maritalStatus: z.string().min(1, "El estado civil es requerido"),
  spouseName: z.string().optional(),
  anniversary: z.string().optional(),
  nationality: z.string().optional(),
  
  // Religious Information
  baptismDate: z.string().optional(),
  baptismPlace: z.string().optional(),
  attendanceLength: z.string().optional(),
  
  // Member Management Fields
  ministry: z.array(z.string()).optional(),
  membershipStatus: z.enum(["active", "inactive", "undefined"]).optional(),
  membershipDate: z.string().optional(),
  notes: z.string().optional(),
  emergencyContact: z.string().optional(),
  skills: z.string().optional(),
  availability: z.string().optional(),
});

type EditMemberData = z.infer<typeof editMemberSchema>;

export default function ApplicationDetails() {
  const [match, params] = useRoute("/application/:id");
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { isAdmin } = useAuth();
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  
  if (!match || !params?.id) {
    return <div>Application not found</div>;
  }

  const applicationId = parseInt(params.id);

  const { data: application, isLoading } = useQuery<MembershipApplication>({
    queryKey: ["/api/membership-applications", applicationId],
    queryFn: () => fetch(`/api/membership-applications/${applicationId}`).then(res => res.json()),
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ status }: { status: string }) => {
      const response = await apiRequest(
        "PATCH",
        `/api/membership-applications/${applicationId}/status`,
        { status }
      );
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/membership-applications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/membership-applications", applicationId] });
      toast({
        title: "Estado actualizado",
        description: "El estado de la solicitud ha sido actualizado exitosamente.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "No se pudo actualizar el estado de la solicitud.",
        variant: "destructive",
      });
    },
  });

  const updateMemberMutation = useMutation({
    mutationFn: async (data: EditMemberData) => {
      const response = await apiRequest(
        "PATCH",
        `/api/membership-applications/${applicationId}`,
        data
      );
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/membership-applications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/membership-applications", applicationId] });
      setEditDialogOpen(false);
      toast({
        title: "Información actualizada",
        description: "La información del miembro ha sido actualizada exitosamente.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "No se pudo actualizar la información del miembro.",
        variant: "destructive",
      });
    },
  });

  // Helper function to format date for input - ensures date string is in YYYY-MM-DD format
  // Uses local timezone to prevent browser timezone conversion
  const formatDateForInput = (dateString: string | null | undefined): string => {
    if (!dateString) return "";
    
    // If it's already in YYYY-MM-DD format, validate it represents the correct local date
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
      // Create a local date object without timezone conversion
      const [year, month, day] = dateString.split('-').map(Number);
      const localDate = new Date(year, month - 1, day); // Creates local date
      
      // Verify the date components match (handles invalid dates like Feb 30)
      if (localDate.getFullYear() === year && 
          localDate.getMonth() === month - 1 && 
          localDate.getDate() === day) {
        return dateString; // Return original if valid
      }
    }
    
    // Handle ISO date strings by extracting just the date part
    if (dateString.includes('T')) {
      const datePart = dateString.split('T')[0];
      return formatDateForInput(datePart);
    }
    
    // For any other date format, return empty to avoid errors
    return "";
  };

  const editForm = useForm<EditMemberData>({
    resolver: zodResolver(editMemberSchema),
  });

  // Reset form values when application data loads
  useEffect(() => {
    if (application) {
      const formattedDates = {
        dateOfBirth: formatDateForInput(application.dateOfBirth),
        anniversary: formatDateForInput(application.anniversary),
        baptismDate: formatDateForInput(application.baptismDate),
        membershipDate: formatDateForInput(application.membershipDate)
      };
      
      editForm.reset({
        // Personal Information
        fullName: application.fullName || "",
        email: application.email || "",
        phone: application.phone || "",
        mobile: application.mobile || "",
        address: application.address || "",
        dateOfBirth: formattedDates.dateOfBirth,
        gender: application.gender || "",
        profilePicture: application.profilePicture || "",
        
        // Basic Information
        maritalStatus: application.maritalStatus || "",
        spouseName: application.spouseName || "",
        anniversary: formattedDates.anniversary,
        nationality: application.nationality || "",
        
        // Religious Information
        baptismDate: formattedDates.baptismDate,
        baptismPlace: application.baptismPlace || "",
        attendanceLength: application.attendanceLength || "",
        
        // Member Management Fields
        ministry: application.ministry || [],
        membershipStatus: (application.membershipStatus as "active" | "inactive" | "undefined") || "active",
        membershipDate: formattedDates.membershipDate,
        notes: application.notes || "",
        emergencyContact: application.emergencyContact || "",
        skills: application.skills || "",
        availability: application.availability || "",
      });


    }
  }, [application, editForm]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
            <div className="h-96 bg-gray-200 dark:bg-gray-700 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!application) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
        <div className="max-w-4xl mx-auto text-center py-16">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Solicitud no encontrada
          </h1>
          <Button asChild>
            <Link href="/">Volver al Panel</Link>
          </Button>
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
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="ghost" asChild>
                <Link href="/">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Volver al Panel
                </Link>
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Solicitud #{application.id}
                </h1>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                  Enviada el {application.submittedAt ? format(new Date(application.submittedAt), "dd 'de' MMMM 'de' yyyy 'a las' HH:mm", { locale: es }) : "Fecha no disponible"}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.print()}
                className="print:hidden"
              >
                <Printer className="w-4 h-4 mr-2" />
                Imprimir Perfil
              </Button>
              {getStatusBadge(application.status || "pending")}
            </div>
          </div>
        </div>
      </div>

      {/* Print Content - Hidden on screen, visible when printing */}
      <div className="print-content" style={{ display: 'none' }}>
        <div className="print-header">
          {application.profilePicture && (
            <img
              src={application.profilePicture}
              alt={application.fullName}
              className="print-avatar"
            />
          )}
          <div className="print-name">{application.fullName}</div>
          <div className="print-subtitle">Iglesia Bautista Betania</div>
          <div className="print-subtitle">Perfil de Miembro</div>
        </div>

        <div className="print-section">
          <div className="print-section-title">Información Personal</div>
          <div className="print-info-grid">
            <div>
              <div className="print-info-item">
                <span className="print-info-label">Email:</span>
                <span className="print-info-value">{application.email}</span>
              </div>
              <div className="print-info-item">
                <span className="print-info-label">Teléfono:</span>
                <span className="print-info-value">{application.phone || "N/A"}</span>
              </div>
              <div className="print-info-item">
                <span className="print-info-label">Móvil:</span>
                <span className="print-info-value">{application.mobile || "N/A"}</span>
              </div>
              <div className="print-info-item">
                <span className="print-info-label">Fecha de Nacimiento:</span>
                <span className="print-info-value">{formatDateForDisplaySpanish(application.dateOfBirth)}</span>
              </div>
              <div className="print-info-item">
                <span className="print-info-label">Género:</span>
                <span className="print-info-value">{application.gender || "N/A"}</span>
              </div>
            </div>
            <div>
              <div className="print-info-item">
                <span className="print-info-label">Estado Civil:</span>
                <span className="print-info-value">{application.maritalStatus || "N/A"}</span>
              </div>
              <div className="print-info-item">
                <span className="print-info-label">Nacionalidad:</span>
                <span className="print-info-value">{application.nationality || "N/A"}</span>
              </div>
              <div className="print-info-item">
                <span className="print-info-label">Dirección:</span>
                <span className="print-info-value">{application.address || "N/A"}</span>
              </div>
              {application.spouseName && (
                <div className="print-info-item">
                  <span className="print-info-label">Cónyuge:</span>
                  <span className="print-info-value">{application.spouseName}</span>
                </div>
              )}
              <div className="print-info-item">
                <span className="print-info-label">Contacto de Emergencia:</span>
                <span className="print-info-value">{application.emergencyContact || "N/A"}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="print-section">
          <div className="print-section-title">Información Religiosa</div>
          <div className="print-info-grid">
            <div>
              {application.baptismDate && (
                <div className="print-info-item">
                  <span className="print-info-label">Fecha de Bautismo:</span>
                  <span className="print-info-value">{formatDateForDisplay(application.baptismDate)}</span>
                </div>
              )}
              {application.baptismPlace && (
                <div className="print-info-item">
                  <span className="print-info-label">Lugar de Bautismo:</span>
                  <span className="print-info-value">{application.baptismPlace}</span>
                </div>
              )}
              <div className="print-info-item">
                <span className="print-info-label">Tiempo Asistiendo:</span>
                <span className="print-info-value">{application.attendanceLength || "N/A"}</span>
              </div>
            </div>
            <div>
              <div className="print-info-item">
                <span className="print-info-label">Acepta Estatutos:</span>
                <span className="print-info-value">{application.agreeToStatutes || "N/A"}</span>
              </div>
              <div className="print-info-item">
                <span className="print-info-label">Acepta Declaración:</span>
                <span className="print-info-value">{application.agreeWithStatement || "N/A"}</span>
              </div>
              <div className="print-info-item">
                <span className="print-info-label">Pacto de Membresía:</span>
                <span className="print-info-value">{application.covenantAgreement ? "Sí" : "No"}</span>
              </div>
            </div>
          </div>
        </div>

        {application.status === "approved" && (
          <div className="print-section">
            <div className="print-section-title">Información de Membresía</div>
            <div className="print-info-grid">
              <div>
                {application.membershipDate && (
                  <div className="print-info-item">
                    <span className="print-info-label">Fecha de Membresía:</span>
                    <span className="print-info-value">{formatDateForDisplaySpanish(application.membershipDate)}</span>
                  </div>
                )}
                <div className="print-info-item">
                  <span className="print-info-label">Estado:</span>
                  <span className="print-info-value">
                    {application.membershipStatus === "active" ? "Activo" : 
                     application.membershipStatus === "inactive" ? "Inactivo" : "Indefinido"}
                  </span>
                </div>
              </div>
              <div>
                {application.ministry && application.ministry.length > 0 && (
                  <div className="print-info-item">
                    <span className="print-info-label">Ministerios:</span>
                    <span className="print-info-value">{application.ministry.join(", ")}</span>
                  </div>
                )}
              </div>
            </div>
            
            {application.skills && (
              <div className="print-info-item" style={{ marginTop: '15px' }}>
                <div className="print-info-label" style={{ display: 'block', marginBottom: '5px' }}>
                  Habilidades y Talentos:
                </div>
                <div className="print-info-value" style={{ lineHeight: '1.4' }}>
                  {application.skills}
                </div>
              </div>
            )}
            
            {application.availability && (
              <div className="print-info-item" style={{ marginTop: '15px' }}>
                <div className="print-info-label" style={{ display: 'block', marginBottom: '5px' }}>
                  Disponibilidad:
                </div>
                <div className="print-info-value" style={{ lineHeight: '1.4' }}>
                  {application.availability}
                </div>
              </div>
            )}
            
            {application.notes && (
              <div className="print-info-item" style={{ marginTop: '15px' }}>
                <div className="print-info-label" style={{ display: 'block', marginBottom: '5px' }}>
                  Notas del Liderazgo:
                </div>
                <div className="print-info-value" style={{ lineHeight: '1.4' }}>
                  {application.notes}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Status Actions */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Acciones de Estado</CardTitle>
            <CardDescription>
              Cambiar el estado de la solicitud de membresía
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4">
              {isAdmin ? (
                <>
                  <Button
                    onClick={() => updateStatusMutation.mutate({ status: "approved" })}
                    disabled={updateStatusMutation.isPending || application.status === "approved"}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Aprobar
                  </Button>
                  <Button
                    onClick={() => updateStatusMutation.mutate({ status: "rejected" })}
                    disabled={updateStatusMutation.isPending || application.status === "rejected"}
                    variant="destructive"
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    Rechazar
                  </Button>
                  <Button
                    onClick={() => updateStatusMutation.mutate({ status: "pending" })}
                    disabled={updateStatusMutation.isPending || application.status === "pending"}
                    variant="outline"
                  >
                    <Clock className="w-4 h-4 mr-2" />
                    Marcar Pendiente
                  </Button>
                </>
              ) : (
                <p className="text-sm text-gray-500 italic">Solo los administradores pueden cambiar el estado de las solicitudes.</p>
              )}
              
              {application.status === "approved" && isAdmin && (
                <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="bg-blue-50 hover:bg-blue-100 text-blue-700">
                      <Edit className="w-4 h-4 mr-2" />
                      Editar Información de Miembro
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Editar Información de Miembro</DialogTitle>
                      <DialogDescription>
                        Actualizar información adicional para miembros aprobados
                      </DialogDescription>
                    </DialogHeader>
                    
                    <Form {...editForm}>
                      <form onSubmit={editForm.handleSubmit((data) => updateMemberMutation.mutate(data))} className="space-y-6">
                        {/* Personal Information Section */}
                        <div className="space-y-4">
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Información Personal</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                              control={editForm.control}
                              name="fullName"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Nombre Completo</FormLabel>
                                  <FormControl>
                                    <Input {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            
                            <FormField
                              control={editForm.control}
                              name="email"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Correo Electrónico</FormLabel>
                                  <FormControl>
                                    <Input type="email" {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            
                            <FormField
                              control={editForm.control}
                              name="phone"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Teléfono</FormLabel>
                                  <FormControl>
                                    <Input {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            
                            <FormField
                              control={editForm.control}
                              name="mobile"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Móvil</FormLabel>
                                  <FormControl>
                                    <Input {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            
                            <FormField
                              control={editForm.control}
                              name="dateOfBirth"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Fecha de Nacimiento</FormLabel>
                                  <FormControl>
                                    <DateInput 
                                      value={field.value || ""} 
                                      onChange={field.onChange}
                                      onBlur={field.onBlur}
                                      name={field.name}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            
                            <FormField
                              control={editForm.control}
                              name="gender"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Género</FormLabel>
                                  <FormControl>
                                    <Select onValueChange={field.onChange} value={field.value || ""}>
                                      <SelectTrigger>
                                        <SelectValue placeholder="Seleccionar género" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="Masculino">Masculino</SelectItem>
                                        <SelectItem value="Femenino">Femenino</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            
                            {/* Profile Picture Upload */}
                            <FormField
                              control={editForm.control}
                              name="profilePicture"
                              render={({ field }) => (
                                <FormItem className="col-span-2">
                                  <FormLabel>Foto de Perfil</FormLabel>
                                  <FormControl>
                                    <div className="space-y-4">
                                      {field.value && (
                                        <div className="flex items-center space-x-4">
                                          <img
                                            src={field.value}
                                            alt="Foto de perfil"
                                            className="w-16 h-16 rounded-full object-cover border"
                                          />
                                          <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() => field.onChange("")}
                                          >
                                            Eliminar Foto
                                          </Button>
                                        </div>
                                      )}
                                      <Input
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={(e) => {
                                          const file = e.target.files?.[0];
                                          if (file) {
                                            // Check file size (limit to 5MB)
                                            if (file.size > 5 * 1024 * 1024) {
                                              toast({
                                                title: "Archivo muy grande",
                                                description: "Por favor selecciona una imagen menor a 5MB.",
                                                variant: "destructive",
                                              });
                                              return;
                                            }

                                            // Compress image before converting to base64
                                            const canvas = document.createElement('canvas');
                                            const ctx = canvas.getContext('2d');
                                            const img = new Image();
                                            
                                            img.onload = () => {
                                              // Set max dimensions for optimal storage
                                              const maxWidth = 300;
                                              const maxHeight = 300;
                                              
                                              let { width, height } = img;
                                              
                                              // Calculate new dimensions maintaining aspect ratio
                                              if (width > height) {
                                                if (width > maxWidth) {
                                                  height = (height * maxWidth) / width;
                                                  width = maxWidth;
                                                }
                                              } else {
                                                if (height > maxHeight) {
                                                  width = (width * maxHeight) / height;
                                                  height = maxHeight;
                                                }
                                              }
                                              
                                              canvas.width = width;
                                              canvas.height = height;
                                              
                                              // Draw and compress with high quality
                                              ctx?.drawImage(img, 0, 0, width, height);
                                              const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.8);
                                              field.onChange(compressedDataUrl);
                                              
                                              // Cleanup
                                              URL.revokeObjectURL(img.src);
                                            };
                                            
                                            img.onerror = () => {
                                              toast({
                                                title: "Error",
                                                description: "No se pudo procesar la imagen.",
                                                variant: "destructive",
                                              });
                                            };
                                            
                                            img.src = URL.createObjectURL(file);
                                          }
                                        }}
                                      />
                                    </div>
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>
                          
                          <FormField
                            control={editForm.control}
                            name="address"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Dirección</FormLabel>
                                <FormControl>
                                  <Textarea {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        <Separator />

                        {/* Basic Information Section */}
                        <div className="space-y-4">
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Información Básica</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                              control={editForm.control}
                              name="maritalStatus"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Estado Civil</FormLabel>
                                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                      <SelectTrigger>
                                        <SelectValue placeholder="Seleccionar estado civil" />
                                      </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                      <SelectItem value="Soltero(a)">Soltero(a)</SelectItem>
                                      <SelectItem value="Casado(a)">Casado(a)</SelectItem>
                                      <SelectItem value="Divorciado(a)">Divorciado(a)</SelectItem>
                                      <SelectItem value="Viudo(a)">Viudo(a)</SelectItem>
                                    </SelectContent>
                                  </Select>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            
                            <FormField
                              control={editForm.control}
                              name="spouseName"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Nombre del Cónyuge</FormLabel>
                                  <FormControl>
                                    <Input placeholder="Si aplica" {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            
                            <FormField
                              control={editForm.control}
                              name="anniversary"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Fecha de Aniversario</FormLabel>
                                  <FormControl>
                                    <DateInput 
                                      value={field.value || ""} 
                                      onChange={field.onChange}
                                      onBlur={field.onBlur}
                                      name={field.name}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            
                            <FormField
                              control={editForm.control}
                              name="nationality"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Nacionalidad</FormLabel>
                                  <FormControl>
                                    <Input {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>
                        </div>

                        <Separator />

                        {/* Religious Information Section */}
                        <div className="space-y-4">
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Información Religiosa</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                              control={editForm.control}
                              name="baptismDate"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Fecha de Bautismo</FormLabel>
                                  <FormControl>
                                    <DateInput 
                                      value={field.value || ""} 
                                      onChange={field.onChange}
                                      onBlur={field.onBlur}
                                      name={field.name}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            
                            <FormField
                              control={editForm.control}
                              name="baptismPlace"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Lugar de Bautismo</FormLabel>
                                  <FormControl>
                                    <Input {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            
                            <FormField
                              control={editForm.control}
                              name="attendanceLength"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Tiempo Asistiendo a la Iglesia</FormLabel>
                                  <FormControl>
                                    <Input placeholder="Ej: 2 años" {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>
                        </div>

                        <Separator />

                        {/* Member Management Section */}
                        <div className="space-y-4">
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Información de Membresía</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                              control={editForm.control}
                              name="ministry"
                              render={({ field }) => {
                                const MINISTRIES = [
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
                                const selected: string[] = field.value || [];
                                const toggle = (name: string) => {
                                  const next = selected.includes(name)
                                    ? selected.filter((m) => m !== name)
                                    : [...selected, name];
                                  field.onChange(next);
                                };
                                return (
                                  <FormItem className="md:col-span-2">
                                    <FormLabel>Ministerios</FormLabel>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 rounded-md border p-3">
                                      {MINISTRIES.map((name) => (
                                        <div key={name} className="flex items-center space-x-2">
                                          <Checkbox
                                            id={`ministry-${name}`}
                                            checked={selected.includes(name)}
                                            onCheckedChange={() => toggle(name)}
                                          />
                                          <label
                                            htmlFor={`ministry-${name}`}
                                            className="text-sm cursor-pointer select-none"
                                          >
                                            {name}
                                          </label>
                                        </div>
                                      ))}
                                    </div>
                                    <FormMessage />
                                  </FormItem>
                                );
                              }}
                            />
                            
                            <FormField
                              control={editForm.control}
                              name="membershipStatus"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Estado de Membresía</FormLabel>
                                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                      <SelectTrigger>
                                        <SelectValue placeholder="Seleccionar estado" />
                                      </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                      <SelectItem value="active">Activo</SelectItem>
                                      <SelectItem value="inactive">Inactivo</SelectItem>
                                      <SelectItem value="undefined">Indefinido</SelectItem>
                                    </SelectContent>
                                  </Select>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            
                            <FormField
                              control={editForm.control}
                              name="membershipDate"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Fecha de Membresía</FormLabel>
                                  <FormControl>
                                    <DateInput 
                                      value={field.value || ""} 
                                      onChange={field.onChange}
                                      onBlur={field.onBlur}
                                      name={field.name}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            
                            <FormField
                              control={editForm.control}
                              name="emergencyContact"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Contacto de Emergencia</FormLabel>
                                  <FormControl>
                                    <Input placeholder="Nombre y teléfono" {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>
                        </div>
                        
                        <FormField
                          control={editForm.control}
                          name="skills"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Habilidades y Talentos</FormLabel>
                              <FormControl>
                                <Textarea 
                                  placeholder="Describe las habilidades, talentos o experiencias que pueden contribuir al ministerio..."
                                  {...field} 
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={editForm.control}
                          name="availability"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Disponibilidad</FormLabel>
                              <FormControl>
                                <Textarea 
                                  placeholder="Describe cuándo está disponible para servir (días, horarios, etc.)..."
                                  {...field} 
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={editForm.control}
                          name="notes"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Notas Adicionales</FormLabel>
                              <FormControl>
                                <Textarea 
                                  placeholder="Notas adicionales del liderazgo..."
                                  {...field} 
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <div className="flex justify-end space-x-2">
                          <Button type="button" variant="outline" onClick={() => setEditDialogOpen(false)}>
                            Cancelar
                          </Button>
                          <Button type="submit" disabled={updateMemberMutation.isPending}>
                            {updateMemberMutation.isPending ? "Guardando..." : "Guardar Cambios"}
                          </Button>
                        </div>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Personal Information */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <User className="w-5 h-5 mr-2" />
              Información Personal
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-start space-x-6">
              <div className="w-36 h-36 flex-shrink-0 rounded-lg overflow-hidden border border-gray-200 bg-gray-100 flex items-center justify-center">
                {application.profilePicture ? (
                  <img
                    src={application.profilePicture}
                    alt={application.fullName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-3xl font-bold text-gray-400">
                    {application.fullName ? application.fullName.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2) : 'N/A'}
                  </span>
                )}
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                  {application.fullName}
                </h3>
                <div className="mt-2 space-y-2">
                  <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                    <Mail className="w-4 h-4 mr-2" />
                    {application.email}
                  </div>
                  {application.phone && (
                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                      <Phone className="w-4 h-4 mr-2" />
                      Teléfono: {application.phone}
                    </div>
                  )}
                  {application.mobile && (
                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                      <Phone className="w-4 h-4 mr-2" />
                      Móvil: {application.mobile}
                    </div>
                  )}
                  <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                    <Calendar className="w-4 h-4 mr-2" />
                    {formatDateForDisplaySpanish(application.dateOfBirth)}
                  </div>
                  <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                    <MapPin className="w-4 h-4 mr-2" />
                    {application.address}
                  </div>
                </div>
              </div>
            </div>

            <Separator />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">Información Básica</h4>
                <dl className="space-y-2">
                  <div>
                    <dt className="text-sm text-gray-600 dark:text-gray-400">Nacionalidad:</dt>
                    <dd className="text-sm font-medium">{application.nationality || "No especificada"}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-gray-600 dark:text-gray-400">Género:</dt>
                    <dd className="text-sm font-medium">{application.gender || "No especificado"}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-gray-600 dark:text-gray-400">Estado Civil:</dt>
                    <dd className="text-sm font-medium">
                      {application.maritalStatus === "single" ? "Soltero/a" :
                       application.maritalStatus === "married" ? "Casado/a" :
                       application.maritalStatus === "divorced" ? "Divorciado/a" :
                       application.maritalStatus === "widowed" ? "Viudo/a" :
                       application.maritalStatus}
                    </dd>
                  </div>
                  {application.spouseName && (
                    <div>
                      <dt className="text-sm text-gray-600 dark:text-gray-400">Cónyuge:</dt>
                      <dd className="text-sm font-medium">{application.spouseName}</dd>
                    </div>
                  )}
                </dl>
              </div>

              <div>
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">Información Religiosa</h4>
                <dl className="space-y-2">
                  {application.baptismDate && (
                    <div>
                      <dt className="text-sm text-gray-600 dark:text-gray-400">Fecha de Bautismo:</dt>
                      <dd className="text-sm font-medium">
                        {formatDateForDisplay(application.baptismDate)}
                      </dd>
                    </div>
                  )}
                  {application.baptismPlace && (
                    <div>
                      <dt className="text-sm text-gray-600 dark:text-gray-400">Lugar de Bautismo:</dt>
                      <dd className="text-sm font-medium">{application.baptismPlace}</dd>
                    </div>
                  )}
                  {application.attendanceLength && (
                    <div>
                      <dt className="text-sm text-gray-600 dark:text-gray-400">Tiempo Asistiendo:</dt>
                      <dd className="text-sm font-medium">{application.attendanceLength}</dd>
                    </div>
                  )}
                </dl>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Testimony */}
        {(application.lifeBeforeSalvation || application.howGodWorked || application.lifeAfterSalvation || application.whatIsGospel) && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Testimonio de Salvación</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {application.lifeBeforeSalvation && (
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                    ¿Cómo era su vida antes de conocer a Cristo?
                  </h4>
                  <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                    {application.lifeBeforeSalvation}
                  </p>
                </div>
              )}
              
              {application.howGodWorked && (
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                    ¿Cómo obró Dios en su corazón para llevarlo a Cristo?
                  </h4>
                  <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                    {application.howGodWorked}
                  </p>
                </div>
              )}
              
              {application.lifeAfterSalvation && (
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                    ¿Cómo ha cambiado su vida desde que conoció a Cristo?
                  </h4>
                  <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                    {application.lifeAfterSalvation}
                  </p>
                </div>
              )}
              
              {application.whatIsGospel && (
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                    ¿Qué es el evangelio?
                  </h4>
                  <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                    {application.whatIsGospel}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Member Information (only show if approved and has member data) */}
        {application.status === "approved" && ((application.ministry && application.ministry.length > 0) || application.membershipDate || application.notes || application.emergencyContact || application.skills || application.availability) && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Información de Membresía</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {application.ministry && application.ministry.length > 0 && (
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-white">Ministerios</h4>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {application.ministry.map((m) => (
                        <span key={m} className="inline-block bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs px-2 py-0.5 rounded-full">{m}</span>
                      ))}
                    </div>
                  </div>
                )}
                
                {application.membershipStatus && (
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-white">Estado de Membresía</h4>
                    <p className="text-sm text-gray-700 dark:text-gray-300">
                      {application.membershipStatus === "active" ? "Activo" : 
                       application.membershipStatus === "inactive" ? "Inactivo" : "Indefinido"}
                    </p>
                  </div>
                )}
                
                {application.membershipDate && (
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-white">Fecha de Membresía</h4>
                    <p className="text-sm text-gray-700 dark:text-gray-300">
                      {formatDateForDisplaySpanish(application.membershipDate)}
                    </p>
                  </div>
                )}
                
                {application.emergencyContact && (
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-white">Contacto de Emergencia</h4>
                    <p className="text-sm text-gray-700 dark:text-gray-300">{application.emergencyContact}</p>
                  </div>
                )}
              </div>
              
              {application.skills && (
                <div className="mt-4">
                  <h4 className="font-medium text-gray-900 dark:text-white mb-2">Habilidades y Talentos</h4>
                  <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{application.skills}</p>
                </div>
              )}
              
              {application.availability && (
                <div className="mt-4">
                  <h4 className="font-medium text-gray-900 dark:text-white mb-2">Disponibilidad</h4>
                  <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{application.availability}</p>
                </div>
              )}
              
              {application.notes && (
                <div className="mt-4">
                  <h4 className="font-medium text-gray-900 dark:text-white mb-2">Notas del Liderazgo</h4>
                  <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{application.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Agreements */}
        <Card>
          <CardHeader>
            <CardTitle>Compromisos y Declaraciones</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center">
                {application.agreeToStatutes === "Sí" ? 
                  <CheckCircle className="w-5 h-5 text-green-600 mr-2" /> :
                  <XCircle className="w-5 h-5 text-red-600 mr-2" />
                }
                <span className="text-sm">
                  {application.agreeToStatutes === "Sí" ? "Acepta" : "No acepta"} los estatutos de la iglesia
                </span>
              </div>
              <div className="flex items-center">
                {application.readStatement === "Sí" ? 
                  <CheckCircle className="w-5 h-5 text-green-600 mr-2" /> :
                  <XCircle className="w-5 h-5 text-red-600 mr-2" />
                }
                <span className="text-sm">
                  {application.readStatement === "Sí" ? "Ha leído" : "No ha leído"} la declaración doctrinal
                </span>
              </div>
              <div className="flex items-center">
                {application.agreeWithStatement === "Sí" ? 
                  <CheckCircle className="w-5 h-5 text-green-600 mr-2" /> :
                  <XCircle className="w-5 h-5 text-red-600 mr-2" />
                }
                <span className="text-sm">
                  {application.agreeWithStatement === "Sí" ? "Está de acuerdo" : "No está de acuerdo"} con la declaración doctrinal
                </span>
              </div>
              <div className="flex items-center">
                {application.hasDisagreements === "No" ? 
                  <CheckCircle className="w-5 h-5 text-green-600 mr-2" /> :
                  <XCircle className="w-5 h-5 text-red-600 mr-2" />
                }
                <span className="text-sm">
                  {application.hasDisagreements === "No" ? "No tiene desacuerdos" : "Tiene desacuerdos"} con la declaración doctrinal
                </span>
              </div>
              {application.disagreements && (
                <div className="mt-4 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                  <h5 className="font-medium text-gray-900 dark:text-white mb-2">Desacuerdos específicos:</h5>
                  <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                    {application.disagreements}
                  </p>
                </div>
              )}
              <div className="flex items-center">
                {application.covenantAgreement ? 
                  <CheckCircle className="w-5 h-5 text-green-600 mr-2" /> :
                  <XCircle className="w-5 h-5 text-red-600 mr-2" />
                }
                <span className="text-sm">
                  {application.covenantAgreement ? "Acepta" : "No acepta"} el pacto de membresía
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}