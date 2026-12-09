import { SignIn } from '@clerk/nextjs'

export default function SignInPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-navy-900 to-emerald-950 flex items-center justify-center p-4">
      <SignIn
        appearance={{
          elements: {
            rootBox: "mx-auto",
            card: "bg-slate-800/90 backdrop-blur border border-emerald-500/30 shadow-2xl rounded-2xl",
            headerTitle: "text-emerald-400",
            headerSubtitle: "text-slate-400",
            socialButtonsBlockButton: "bg-slate-700 hover:bg-slate-600 border border-slate-600 text-white",
            dividerRow: "text-slate-500",
            dividerText: "text-slate-500",
            formFieldLabel: "text-slate-300",
            formFieldInput: "bg-slate-700/50 border-slate-600 text-white focus:border-emerald-500",
            formFieldInputShowPasswordButton: "text-slate-400",
            formFieldHintText: "text-slate-500",
            footerActionLink: "text-emerald-400 hover:text-emerald-300",
            footerAction: "text-slate-400",
            footer: "bg-slate-900/50",
            identityPreview: "bg-slate-700/50 border-slate-600",
            identityPreviewText: "text-white",
            identityPreviewEditButton: "text-emerald-400",
            identityPreviewAvatar: "bg-emerald-500/20",
            identityPreviewPrimaryButton: "bg-emerald-600 hover:bg-emerald-500",
            identityPreviewSecondaryButton: "bg-slate-700 hover:bg-slate-600",
            alert: "bg-red-500/20 border-red-500/50 text-red-400",
            alertText: "text-red-400",
            buttons: {
              primary: "bg-emerald-600 hover:bg-emerald-500 text-white",
              secondary: "bg-slate-700 hover:bg-slate-600 text-white",
            },
          },
        }}
      />
    </div>
  )
}
