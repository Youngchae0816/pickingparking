package com.pickingparking

import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultReactActivityDelegate

class MainActivity : ReactActivity() {
    override fun getMainComponentName(): String = "pickingparking"

    override fun createReactActivityDelegate(): ReactActivityDelegate =
        DefaultReactActivityDelegate(
            this,
            mainComponentName,
            /* fabricEnabled = */ false,   // 새 아키텍처(Fabric) 끔
            /* concurrentRootEnabled = */ false
        )
}
