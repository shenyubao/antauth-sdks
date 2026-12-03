Pod::Spec.new do |s|
  s.name = 'AntAuthSupport'
  s.version = '0.1.0'
  s.summary = 'AntAuth native authentication presentation support'
  s.homepage = 'https://auth.qianhome.cn/docs'
  s.license = { :type => 'MIT', :file => 'LICENSE' }
  s.author = { 'AntAuth' => 'system@qianhome.cn' }
  s.source = { :git => 'https://github.com/shenyubao/antauth-sdks.git', :tag => "v#{s.version}" }
  s.platform = :ios, '17.4'
  s.source_files = 'sdks/ios/Sources/AntAuthSupport/**/*.{h,m}'
  s.public_header_files = 'sdks/ios/Sources/AntAuthSupport/include/*.h'
  s.pod_target_xcconfig = { 'DEFINES_MODULE' => 'YES' }
  s.dependency 'AntAuthAppAuth', '0.1.0'
  s.subspec 'Core' do |ss|
  end
  s.subspec 'Wechat' do |ss|
    ss.dependency 'WechatOpenSDK-XCFramework', '2.0.5'
  end
  s.default_subspecs = 'Core'
end
