"use client"

import { Toaster as Sonner, type ToasterProps } from "sonner"
import {
  HiOutlineArrowPath,
  HiOutlineCheckCircle,
  HiOutlineExclamationTriangle,
  HiOutlineInformationCircle,
  HiOutlineXCircle,
} from "react-icons/hi2"

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      className="toaster group font-fustat"
      icons={{
        success: (
          <HiOutlineCheckCircle className="size-4 text-status-success-foreground" />
        ),
        info: (
          <HiOutlineInformationCircle className="size-4 text-primary" />
        ),
        warning: (
          <HiOutlineExclamationTriangle className="size-4 text-status-warning-foreground" />
        ),
        error: (
          <HiOutlineXCircle className="size-4 text-destructive" />
        ),
        loading: (
          <HiOutlineArrowPath className="size-4 animate-spin text-primary" />
        ),
      }}
      style={
        {
          "--normal-bg": "var(--card)",
          "--normal-text": "var(--card-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "0.75rem",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast:
            "cn-toast font-fustat rounded-xl border border-border/80 bg-card text-card-foreground shadow-lg px-4 py-3 text-sm",
          title: "font-semibold text-card-foreground",
          description: "text-muted-foreground text-xs",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
