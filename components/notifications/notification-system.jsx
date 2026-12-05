// Real-time notification system component
"use client"

import { useState, useEffect } from "react"
import { Bell, CheckCircle, AlertCircle, Clock, UserCheck, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { getNotifications, markNotificationAsRead, deleteNotification } from "@/lib/data-service"

export function NotificationSystem({ userEmail, userRole }) {
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    // Changed to OR: if either is missing, don't load notifications
    if (!userEmail || !userRole) return

    const loadNotifications = async () => {
      try {
        const userNotifications = await getNotifications(userEmail, userRole)
        setNotifications(userNotifications)
        setUnreadCount(userNotifications.filter((n) => !n.read).length)
      } catch (error) {
        console.error("Failed to load notifications:", error)
      }
    }

    loadNotifications()

    // Poll for new notifications every 10 seconds
    const interval = setInterval(loadNotifications, 10000)
    return () => clearInterval(interval)
  }, [userEmail, userRole])

  const handleMarkAsRead = async (notificationId) => {
    try {
      await markNotificationAsRead(notificationId)
      setNotifications((prev) => prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n)))
      setUnreadCount((prev) => Math.max(0, prev - 1))
    } catch (error) {
      console.error("Failed to mark notification as read:", error)
    }
  }

  const handleDelete = async (e, notificationId) => {
    e.stopPropagation() // Prevent triggering mark as read
    try {
      await deleteNotification(notificationId)
      setNotifications((prev) => prev.filter((n) => n.id !== notificationId))
      // Decrease unread count if the deleted notification was unread
      const wasUnread = notifications.find(n => n.id === notificationId && !n.read)
      if (wasUnread) {
        setUnreadCount((prev) => Math.max(0, prev - 1))
      }
    } catch (error) {
      console.error("Failed to delete notification:", error)
    }
  }

  const getNotificationIcon = (type) => {
    switch (type) {
      case "report_approved":
        return <CheckCircle className="w-4 h-4 text-green-600" />
      case "report_assigned":
        return <UserCheck className="w-4 h-4 text-blue-600" />
      case "report_completed":
        return <CheckCircle className="w-4 h-4 text-green-600" />
      case "task_assigned":
        return <Clock className="w-4 h-4 text-orange-600" />
      case "task_started":
        return <Clock className="w-4 h-4 text-blue-600" />
      case "new_report":
        return <AlertCircle className="w-4 h-4 text-purple-600" />
      default:
        return <AlertCircle className="w-4 h-4 text-gray-600" />
    }
  }

  const formatTimeAgo = (timestamp) => {
    if (!timestamp) return "Just now"

    const now = new Date()
    const notificationTime = new Date(timestamp)
    const diffInMinutes = Math.floor((now - notificationTime) / (1000 * 60))

    if (diffInMinutes < 1) return "Just now"
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`
    return `${Math.floor(diffInMinutes / 1440)}d ago`
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="relative bg-white border-[#D8D2C5] text-[#141A16] hover:bg-[#EDE9E0]">
          <Bell className="w-4 h-4" />
          {unreadCount > 0 && (
            <Badge className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs bg-[#B91C1C] text-white">
              {unreadCount > 9 ? "9+" : unreadCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0 bg-white border-[#E2DDD3] text-[#141A16] shadow-[0_8px_24px_rgba(20,26,22,0.1)] z-[100]" align="end">
        <div className="p-4 border-b border-[#E2DDD3] bg-[#FAF9F6]">
          <h3 className="font-semibold text-[#141A16]">Notifications</h3>
          {unreadCount > 0 && <p className="text-xs text-[#57605A] mt-0.5 tabular-nums">{unreadCount} unread</p>}
        </div>
        <div className="max-h-96 overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="p-6 text-center text-[#57605A]">
              <Bell className="w-7 h-7 mx-auto mb-2 opacity-40" />
              <p className="text-sm">No notifications yet</p>
            </div>
          ) : (
            notifications.slice(0, 10).map((notification) => (
              <div
                key={notification.id}
                className={`p-4 border-b border-[#E2DDD3] hover:bg-[#FAF9F6] transition-colors cursor-pointer group relative ${!notification.read ? "bg-[#E5EFE8]/45" : ""
                  }`}
                onClick={() => !notification.read && handleMarkAsRead(notification.id)}
              >
                <div className="flex items-start gap-3 pr-6">
                  {getNotificationIcon(notification.type)}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <h4 className="font-medium text-sm">{notification.title}</h4>
                      {!notification.read && <div className="w-2 h-2 bg-blue-500 rounded-full mt-1"></div>}
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{notification.message}</p>
                    <p className="text-xs text-muted-foreground mt-2">{formatTimeAgo(notification.createdAt)}</p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute top-2 right-2 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500/20 hover:text-red-500"
                  onClick={(e) => handleDelete(e, notification.id)}
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}
