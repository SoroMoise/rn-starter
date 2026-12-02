package com.yourcompany.visiblerendering

import android.app.Activity
import android.app.Application
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleOwner
import com.facebook.react.ReactActivity
import com.facebook.react.bridge.LifecycleEventListener
import com.facebook.react.bridge.ReactContext
import com.facebook.react.common.LifecycleState
import com.facebook.react.uimanager.UIManagerHelper
import com.facebook.react.uimanager.common.UIManagerType
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.lang.ref.WeakReference

// A system dialog pauses the activity without hiding it, and React Native stops mounting on that
// pause. Only Fabric is resumed: Reanimated's NodesManager cannot tell a stuck loop from a running
// one and can post its frame callback twice, and React Native never resumes WorkletsModule, so a
// pause from here would freeze every worklet for good.
class VisibleRenderingModule : Module() {
  private val mainHandler = Handler(Looper.getMainLooper())
  @Volatile private var destroyed = false
  @Volatile private var application: Application? = null
  @Volatile private var contextRef: WeakReference<ReactContext>? = null
  private var fabricRef: WeakReference<LifecycleEventListener>? = null
  private var openDialogs = 0
  private var forced = false

  private val activityCallbacks = object : Application.ActivityLifecycleCallbacks {
    // Posted: androidx moves the activity to STARTED only once onStart has returned, and a check made
    // here would read CREATED on a return from the recents or a screen turned back on.
    override fun onActivityStarted(activity: Activity) {
      if (activity is ReactActivity) mainHandler.post { resumeWhileCovered(activity) }
    }

    override fun onActivityResumed(activity: Activity) {
      if (activity is ReactActivity) pauseForced()
    }

    override fun onActivityStopped(activity: Activity) {
      if (activity is ReactActivity) pauseForced()
    }

    override fun onActivityCreated(activity: Activity, savedInstanceState: Bundle?) = Unit

    override fun onActivityPaused(activity: Activity) = Unit

    override fun onActivitySaveInstanceState(activity: Activity, outState: Bundle) = Unit

    // The result of a request pending on a destroyed activity is never handed back, so its promise
    // never settles: left counted, it would keep Fabric drawing under every later pause.
    override fun onActivityDestroyed(activity: Activity) {
      if (activity is ReactActivity) openDialogs = 0
    }
  }

  override fun definition() = ModuleDefinition {
    Name("VisibleRendering")

    OnCreate {
      val context = appContext.reactContext as? ReactContext ?: return@OnCreate
      contextRef = WeakReference(context)
      val app = context.applicationContext as? Application ?: return@OnCreate
      application = app
      app.registerActivityLifecycleCallbacks(activityCallbacks)
    }

    Function("beginSystemDialog") { beginSystemDialog() }

    Function("endSystemDialog") { endSystemDialog() }

    // Posted: Fabric's own listener runs after this one in the same dispatch, and its pause would undo
    // a resume made here.
    OnActivityEntersBackground {
      mainHandler.post { resumeWhileCovered(null) }
    }

    OnDestroy {
      destroyed = true
      application?.unregisterActivityLifecycleCallbacks(activityCallbacks)
      application = null
      mainHandler.removeCallbacksAndMessages(null)
    }
  }

  private fun beginSystemDialog() {
    val fabric = contextRef?.get()?.let {
      UIManagerHelper.getUIManager(it, UIManagerType.FABRIC) as? LifecycleEventListener
    }
    mainHandler.post {
      if (fabric != null) fabricRef = WeakReference(fabric)
      openDialogs += 1
      resumeWhileCovered(null)
    }
  }

  private fun endSystemDialog() {
    mainHandler.post {
      openDialogs = maxOf(0, openDialogs - 1)
      if (openDialogs == 0) pauseForced()
    }
  }

  private fun resumeWhileCovered(started: Activity?) {
    if (destroyed || openDialogs == 0 || forced) return
    val context = contextRef?.get() ?: return
    if (context.lifecycleState == LifecycleState.RESUMED) return
    val activity = (started ?: context.currentActivity) as? LifecycleOwner ?: return
    if (activity.lifecycle.currentState != Lifecycle.State.STARTED) return
    val fabric = fabricRef?.get() ?: return
    forced = true
    fabric.onHostResume()
  }

  private fun pauseForced() {
    if (!forced) return
    forced = false
    val context = contextRef?.get() ?: return
    if (destroyed || context.lifecycleState == LifecycleState.RESUMED) return
    fabricRef?.get()?.onHostPause()
  }
}
