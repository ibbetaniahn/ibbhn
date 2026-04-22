import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CheckCircle, Church, Save, Send } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { membershipFormSchema, type MembershipFormData } from "@shared/schema";
import { ProgressBar } from "@/components/ui/progress-bar";
import { PersonalInformation } from "@/components/form-sections/personal-information";
import { DoctrinalStatement } from "@/components/form-sections/doctrinal-statement";
import { TestimonyOfSalvation } from "@/components/form-sections/testimony-of-salvation";
import { MembershipCovenant } from "@/components/form-sections/membership-covenant";
import { calculateProgress, saveDraft, loadDraft } from "@/lib/form-utils";
import churchLogo from "@/assets/church-logo-new.png";

export default function MembershipForm() {
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const { toast } = useToast();

  const form = useForm<MembershipFormData>({
    resolver: zodResolver(membershipFormSchema),
    defaultValues: {
      fullName: "",
      dateOfBirth: "",
      email: "",
      profilePicture: "",
      address: "",
      phone: "",
      mobile: "",
      maritalStatus: "",
      spouseName: "",
      anniversary: "",
      nationality: "",
      baptismDate: "",
      baptismPlace: "",
      attendanceLength: "",
      children: Array(8).fill({ name: "", dateOfBirth: "" }),
      agreeToStatutes: "",
      readStatement: "",
      agreeWithStatement: "",
      hasDisagreements: "",
      disagreements: "",
      lifeBeforeSalvation: "",
      howHeardGospel: "",
      lifeAfterSalvation: "",
      whatIsGospel: "",
      covenantAgreement: false,
      ...loadDraft(), // Load saved draft if exists
    },
  });

  const submitMutation = useMutation({
    mutationFn: async (data: MembershipFormData) => {
      // Filter out empty children entries
      const filteredChildren = data.children?.filter(child => 
        child.name?.trim() || child.dateOfBirth?.trim()
      ) || [];

      const submitData = {
        ...data,
        children: JSON.stringify(filteredChildren),
      };

      const response = await apiRequest("POST", "/api/membership-applications", submitData);
      return response.json();
    },
    onSuccess: () => {
      setShowSuccessModal(true);
      localStorage.removeItem("churchMembershipDraft"); // Clear saved draft
      toast({
        title: "Solicitud enviada",
        description: "Su solicitud de membresía ha sido recibida exitosamente.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error al enviar",
        description: error.message || "Hubo un problema al enviar su solicitud.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: MembershipFormData) => {
    submitMutation.mutate(data);
  };

  const handleSaveDraft = () => {
    const formData = form.getValues();
    saveDraft(formData);
    toast({
      title: "Borrador guardado",
      description: "Sus datos han sido guardados localmente.",
    });
  };

  const watchedValues = form.watch();
  const progress = calculateProgress(watchedValues);

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-6 py-8">
          <div className="flex items-center space-x-4 mb-2">
            <div className="flex-shrink-0">
              <img 
                src={churchLogo} 
                alt="Iglesia Bautista Betania Logo" 
                className="h-20 w-auto"
              />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Solicitud de Membresía de la Iglesia</h1>
              <p className="text-lg text-gray-600">Iglesia Bautista Betania (IBB)</p>
            </div>
          </div>
          <div className="mt-6">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <span>Progreso del formulario</span>
                <span>•</span>
                <span>{progress}% completado</span>
              </div>
              <div className="text-sm text-gray-600">
                <span>Fecha de solicitud: </span>
                <span className="font-medium">
                  {new Date().toLocaleDateString('es-ES', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </span>
                <span className="text-gray-400 ml-2">
                  (Application Date: {new Date().toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })})
                </span>
              </div>
            </div>
            <ProgressBar progress={progress} />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-6 py-8">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            {/* Personal Information Section */}
            <PersonalInformation form={form} />

            {/* Doctrinal Statement Section */}
            <DoctrinalStatement form={form} />

            {/* Testimony of Salvation Section */}
            <TestimonyOfSalvation form={form} />

            {/* Membership Covenant Section */}
            <MembershipCovenant form={form} />

            {/* Form Actions */}
            <div className="flex flex-col sm:flex-row gap-4 pt-8">
              <Button
                type="button"
                variant="outline"
                onClick={handleSaveDraft}
                className="flex-1"
                disabled={submitMutation.isPending}
              >
                <Save className="mr-2 h-4 w-4" />
                Guardar borrador (Save Draft)
              </Button>
              
              <Button
                type="submit"
                className="flex-1"
                disabled={submitMutation.isPending}
              >
                <Send className="mr-2 h-4 w-4" />
                {submitMutation.isPending ? "Enviando..." : "Enviar solicitud (Submit Application)"}
              </Button>
            </div>
          </form>
        </Form>

        {/* Success Modal */}
        <Dialog open={showSuccessModal} onOpenChange={setShowSuccessModal}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="text-green-500 text-2xl" />
              </div>
              <DialogTitle className="text-center">¡Solicitud Enviada!</DialogTitle>
            </DialogHeader>
            <div className="text-center">
              <p className="text-gray-600 mb-6">
                Su solicitud de membresía ha sido recibida y será revisada por nuestro equipo pastoral.
              </p>
              <Button onClick={() => setShowSuccessModal(false)} className="w-full">
                Cerrar (Close)
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}
